import type { LayoutTransform, OcrBox, Profile, ProfileId } from "@/types/videoAnalysis/layout";
import type { Side } from "@/types/videoAnalysis/playback";
import { BASE_W, PROFILES, PROFILE_IDS } from "@/lib/videoAnalysis/video/profiles";
import { normalizeTitle, normalizedSimilarity } from "@bpim/textage";

/** 既定の配置（動画の幅に合わせて縮めるだけ） */
export const defaultTransform = (width: number): LayoutTransform => ({ s: width / BASE_W, dx: 0, dy: 0 });

/** 文字が近い枠のうち、いちばん近いもの（近さ 0.75 未満なら null） */
export function findText(boxes: OcrBox[], text: string, min = 0.75): OcrBox | null {
  const t = normalizeTitle(text);
  let best: [OcrBox | null, number] = [null, 0];
  for (const b of boxes) {
    const sim = normalizedSimilarity(normalizeTitle(b.text), t);
    if (sim > best[1]) best = [b, sim];
  }
  return best[1] >= min ? best[0] : null;
}

const center = (b: OcrBox) => ({ x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2 });

type Fit = { profile: ProfileId; transform: LayoutTransform; matched: number; worst: number };

/**
 * プレーする場所の目印の位置から、基準の座標 → 動画の画素 の変換（拡大縮小と平行移動）を最小二乗で求める。
 * 目印が 2 つ未満か、当てはまりが悪ければ null
 */
function fitProfile(boxes: OcrBox[], p: Profile, width: number): Fit | null {
  const pairs = p.anchors.flatMap((a) => {
    const b = findText(boxes, a.text);
    return b ? [{ bx: a.x, by: a.y, ...center(b) }] : [];
  });
  if (pairs.length < 2) return null;
  const n = pairs.length;
  const mbx = pairs.reduce((s, q) => s + q.bx, 0) / n;
  const mby = pairs.reduce((s, q) => s + q.by, 0) / n;
  const mvx = pairs.reduce((s, q) => s + q.x, 0) / n;
  const mvy = pairs.reduce((s, q) => s + q.y, 0) / n;
  let num = 0;
  let den = 0;
  for (const q of pairs) {
    num += (q.bx - mbx) * (q.x - mvx) + (q.by - mby) * (q.y - mvy);
    den += (q.bx - mbx) ** 2 + (q.by - mby) ** 2;
  }
  const s = num / den;
  // 縮尺は動画の幅からも分かるので、外れたら別の配置（か読み違えた目印）とみなす。
  // 目印が 2 つだけのときは、たまたま似た文字を拾っても当てはまってしまうので、ほぼ一致するときだけ認める
  const tolerance = n >= 3 ? 0.15 : 0.03;
  if (!(s > 0) || Math.abs(s / (width / BASE_W) - 1) > tolerance) return null;
  const t = { s, dx: mvx - s * mbx, dy: mvy - s * mby };
  const worst = Math.max(...pairs.map((q) => Math.hypot(q.bx * s + t.dx - q.x, q.by * s + t.dy - q.y)));
  return worst < 25 * s ? { profile: p.id, transform: t, matched: n, worst } : null;
}

/** プレーする場所の配置のうち、目印がいちばん多く当てはまるもの（同じ数なら外れの小さいもの） */
export function chooseProfile(boxes: OcrBox[], width: number): Fit | null {
  const fits = PROFILE_IDS.map((id) => fitProfile(boxes, PROFILES[id], width)).filter((f): f is Fit => f !== null);
  fits.sort((a, b) => b.matched - a.matched || a.worst - b.worst);
  return fits[0] ?? null;
}

/** プレーサイドの既定の配置 */
export const profileOfSide = (side: Side): ProfileId => (side === "2P" ? "2p-standard" : "1p-stream");

/** 「JUDGE」の文字の中心（基準の座標）。判定表はプレーする場所とは別に動かせるので、これを手がかりに探す */
export function findJudgeLabel(boxes: OcrBox[], t: LayoutTransform): { x: number; y: number } | null {
  const b = findText(boxes, "JUDGE", 0.8);
  const c = b ? center(b) : judgeInMerged(boxes);
  if (!c) return null;
  return { x: (c.x - t.dx) / t.s, y: (c.y - t.dy) / t.s };
}

/**
 * 「JUDGE」が右の「AUTO ADJUST」とひとまとまりに読まれた枠（「JUDGE AUTUST」など）から、先頭の「JUDGE」の中心を見積もる。
 * 枠の幅を文字数で割り、先頭 5 文字ぶんの真ん中とする（判定表の位置合わせが ±10px 探すので、そのくらいの誤差は吸収できる）
 */
function judgeInMerged(boxes: OcrBox[]): { x: number; y: number } | null {
  const b = boxes.find((x) => normalizeTitle(x.text).startsWith("judge") && x.text.trim().length > "JUDGE".length);
  if (!b) return null;
  const chars = b.text.trim().length;
  return { x: b.x0 + ((b.x1 - b.x0) * ("JUDGE".length / chars)) / 2, y: (b.y0 + b.y1) / 2 };
}

import type { LaneMapping } from "@/types/videoAnalysis/lanes";
import type { Note, Tempo } from "@/types/videoAnalysis/chart";
import type { Rect } from "@/types/videoAnalysis/video";
import { posToMs } from "@/lib/videoAnalysis/chart/tempo";

/** 譜面の時刻 t のそれぞれに、tol 以内の映像の時刻があれば数える。どちらも昇順 */
function matchCount(video: number[], chart: number[], tol: number): number {
  let c = 0;
  let i = 0;
  for (const t of chart) {
    while (i < video.length && video[i]! < t - tol) i++;
    if (i < video.length && Math.abs(video[i]! - t) <= tol) c++;
  }
  return c;
}

/** 帯に入る映像の時刻を出すときの、譜面の位置のずらし方を調べる範囲と刻み（位置の単位。1 拍 = 32） */
const MAX_LEAD = 12 * 32;
const LEAD_STEP = 0.25;

/**
 * 帯に入ってから判定表が増えるまでの、譜面の位置の差（ノーツの流れる速さは BPM に比例するので、時間ではなく位置で一定）。
 * 全レーンまとめて照合できる数を数えると、照合の許容差の分だけ最大の値が続くので、その続く範囲の真ん中を取る
 * （端を取ると、上下の帯で偏り方が変わって、流れる速さ・判定ラインに届く時刻がずれる）
 */
function estimateLead(video: number[][], chartAbs: number[][], tempo: Tempo, offset: number, max = MAX_LEAD): number {
  const v = video.slice(1).flat().sort((x, y) => x - y);
  const c = chartAbs.slice(1).flat().sort((x, y) => x - y);
  const counts: number[] = [];
  for (let lead = 0; lead < max; lead += LEAD_STEP) counts.push(matchCount(v, c.map((p) => posToMs(tempo, p - lead) + offset), 12));
  let top = 0;
  for (let i = 1; i < counts.length; i++) if (counts[i]! > counts[top]!) top = i;
  // 最大の 98% 以上が続く範囲（読み取りの揺れで 1 つ 2 つ欠けても途切れないように）
  const floor = counts[top]! * 0.98;
  let lo = top;
  let hi = top;
  while (lo > 0 && counts[lo - 1]! >= floor) lo--;
  while (hi < counts.length - 1 && counts[hi + 1]! >= floor) hi++;
  return refineLead(v, c, tempo, offset, ((lo + hi) / 2) * LEAD_STEP);
}

/**
 * 刻みより細かく合わせる。照合できた組ごとのずれ（映像の時刻 - 予想の時刻）を譜面の位置に直し、その中央値だけずらす
 * （流れる速さは、上下の帯のこの値の差から出すので、刻みの粗さがそのまま速さの誤差になる）
 */
function refineLead(video: number[], chart: number[], tempo: Tempo, offset: number, lead: number): number {
  const d: number[] = [];
  let i = 0;
  for (const p of chart) {
    const t = posToMs(tempo, p - lead) + offset;
    while (i < video.length && video[i]! < t - 12) i++;
    if (i >= video.length || Math.abs(video[i]! - t) > 12) continue;
    // ずれ（ms）→ 譜面の位置。映像の方が遅ければ、帯からの距離（lead）は小さい
    const perMs = (posToMs(tempo, p - lead + 1) - posToMs(tempo, p - lead)) || 1;
    d.push((video[i]! - t) / perMs);
  }
  if (!d.length) return lead;
  d.sort((x, y) => x - y);
  return lead - d[d.length >> 1]!;
}

const PERMS = (() => {
  const out: number[][] = [];
  const rec = (rest: number[], cur: number[]) => {
    if (!rest.length) out.push(cur);
    rest.forEach((x, i) => rec([...rest.slice(0, i), ...rest.slice(i + 1)], [...cur, x]));
  };
  rec([1, 2, 3, 4, 5, 6, 7], []);
  return out;
})();

/**
 * 画面の鍵盤 1〜7 に、譜面のどのレーンが来ているか（RANDOM・MIRROR など、曲を通して同じ配置）を決める。
 * あわせて、2 本の帯の通過の差から流れる速さ（位置あたりの px）と、判定ラインに届く位置を出す
 * @param a 上の帯の、レーンごとの通過時刻
 * @param b 下の帯の、レーンごとの通過時刻
 * @param notes 譜面のノーツ
 * @param offset 映像の時刻 - 譜面の時刻
 * @param bands 2 本の帯（基準の座標）
 * @param judgeY 判定ラインの高さ（基準の座標）
 */
export function findMapping(a: number[][], b: number[][], notes: Note[], tempo: Tempo, offset: number, bands: { a: Rect; b: Rect }, judgeY: number): LaneMapping {
  const chartAbs = Array.from({ length: 8 }, (_, l) => notes.filter((n) => n.lane === l).map((n) => n.abs));
  const leadA = estimateLead(a, chartAbs, tempo, offset);
  const leadB = estimateLead(b, chartAbs, tempo, offset, leadA);
  const pxPerPos = (bands.b.y - bands.a.y) / Math.max(leadA - leadB, LEAD_STEP);
  const judgeLead = leadA - (judgeY - bands.a.y) / pxPerPos;
  const shifted = chartAbs.map((ps) => ps.map((p) => posToMs(tempo, p - leadA) + offset));
  const S = a.map((v) => shifted.map((c) => matchCount(v, c, 25)));
  let best = -1;
  let perm = PERMS[0]!;
  for (const p of PERMS) {
    let s = 0;
    for (let v = 0; v < 7; v++) s += S[v + 1]![p[v]!]!;
    if (s > best) {
      best = s;
      perm = p;
    }
  }
  const keys = chartAbs.slice(1).reduce((n, l) => n + l.length, 0);
  return { perm, match: keys ? best / keys : 0, noteLanes: null, leadA, leadB, judgeLead, pxPerPos, judgeLineY: judgeY };
}

import type { LayoutTransform, ProfileId } from "@/types/videoAnalysis/layout";
import type { Side } from "@/types/videoAnalysis/playback";
import type { ProbeResult } from "@/types/videoAnalysis/video";
import { chooseProfile, defaultTransform, findJudgeLabel, profileOfSide } from "@/lib/videoAnalysis/layout/fit";
import { sideOf } from "@/lib/videoAnalysis/layout/side";
import { cluesOf, type FrameClues } from "@/lib/videoAnalysis/title/fromFrame";
import { PROFILES } from "@/lib/videoAnalysis/video/profiles";
import { DEFAULT_JUDGE, locatePanel, OTHER_JUDGE } from "@/lib/videoAnalysis/layout/panel";
import { toGray } from "@/lib/videoAnalysis/video/gray";
import type { Rect } from "@/types/videoAnalysis/video";
import { readFrames } from "./workers";

export type LayoutReading = {
  profile: ProfileId;
  transform: LayoutTransform;
  /** 「JUDGE」の文字の中心（基準の座標）。見つからなければ null */
  judge: { x: number; y: number } | null;
  detected: boolean;
  side: Side | null;
  clues: FrameClues[];
};

/**
 * 曲の途中のフレームを OCR し、プレーする場所の配置（レーンと一緒に動く文字の位置から）と、判定表の手がかり（JUDGE の文字）、
 * 曲の手がかり（曲名・難易度・レベル）を取り出す
 */
export async function readLayout(probe: ProbeResult): Promise<LayoutReading> {
  const boxes = await readFrames(probe.frames);
  const fits = boxes.map((b) => chooseProfile(b, probe.width)).filter((f) => f !== null);
  fits.sort((a, b) => b.matched - a.matched || a.worst - b.worst);
  const side = fits[0] ? PROFILES[fits[0].profile].side : sideOf(boxes.flat(), probe.width);
  const profile = fits[0]?.profile ?? profileOfSide(side ?? "1P");
  const transform = fits[0]?.transform ?? defaultTransform(probe.width);
  const judge = boxes.map((b) => findJudgeLabel(b, transform)).find((j) => j !== null) ?? null;
  return { profile, transform, judge, detected: fits.length > 0, side, clues: boxes.map((b, i) => cluesOf(b, probe.frames[i]!)) };
}

/**
 * 判定表を見つけた配置（判定表を探し始める「JUDGE」の位置と、基準の座標 → 動画の画素の変換）。
 * side は、その位置に判定表があるのが片方のサイドの画面だけのときのサイド（OCR でサイドを判別できなかったときに使う）
 */
export type PanelFound = { transform: LayoutTransform; judge: { x: number; y: number }; side: Side | null };

/**
 * 判定表（JUDGE の欄。PG・GR… と FAST・SLOW の数）を、動画を通して読む前に、取り出し済みのフレームで探す。映っていなければ null。
 * OCR で求めた配置のほか、拡大縮小のない既定の配置（OCR の目印を読み違えて、配置がずれることがある）、1P・2P の既定の位置、
 * 画面の設定で判定表が動く位置でも探し、判定表として読めたフレームが最も多い所を採る
 */
export function findJudgePanel(probe: ProbeResult, reading: LayoutReading): PanelFound | null {
  const sources = probe.frames.map((f) => {
    const c = new OffscreenCanvas(f.width, f.height);
    c.getContext("2d")!.putImageData(f, 0, 0);
    return c;
  });
  const grabWith = (t: LayoutTransform) => (area: Rect) => {
    const c = new OffscreenCanvas(area.w, area.h);
    const ctx = c.getContext("2d", { willReadFrequently: true })!;
    return sources.map((src) => {
      ctx.drawImage(src, area.x * t.s + t.dx, area.y * t.s + t.dy, area.w * t.s, area.h * t.s, 0, 0, area.w, area.h);
      return toGray(ctx.getImageData(0, 0, area.w, area.h).data, area.w, 0, 0, area.w, area.h);
    });
  };
  const fit = reading.transform;
  const plain = defaultTransform(probe.width);
  // OCR で読んだ「JUDGE」の位置を、既定の配置の座標に直したもの
  const judgeOnPlain = reading.judge && { x: (reading.judge.x * fit.s + fit.dx - plain.dx) / plain.s, y: (reading.judge.y * fit.s + fit.dy - plain.dy) / plain.s };
  type Try = [LayoutTransform, { x: number; y: number } | null, Side | null];
  const tries: Try[] = [
    [fit, reading.judge, null],
    [fit, DEFAULT_JUDGE[reading.profile], null],
    [plain, judgeOnPlain, null],
    [plain, DEFAULT_JUDGE["1p-standard"], "1P"],
    [plain, DEFAULT_JUDGE["2p-standard"], "2P"],
    // ほかにありうる所は、OCR で合わせた配置でも試す（録画によって画面全体が少しずれていることがある）
    ...OTHER_JUDGE.flatMap(({ side, ...j }): Try[] => [
      [fit, j, side],
      [plain, j, side],
    ]),
  ];
  // 判定表として読めたフレームが最も多い所（同じなら先の候補）。たまたま 1 フレーム読めた所を採らないため
  let best: (PanelFound & { playing: number }) | null = null;
  for (const [transform, judge, side] of tries) {
    if (!judge) continue;
    const playing = locatePanel(grabWith(transform), judge).playing;
    if (playing > 0 && (!best || playing > best.playing)) best = { transform, judge, side, playing };
    // 同じだけ読めた候補（同じ判定表を別の手がかりから見つけたもの）が片方のサイドにしかない所なら、そのサイドも使う
    else if (best && playing === best.playing && !best.side) best.side = side;
  }
  return best && { transform: best.transform, judge: best.judge, side: best.side };
}
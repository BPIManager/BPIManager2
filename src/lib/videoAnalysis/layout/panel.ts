import digitsJson from "@/constants/videoAnalysis/digits.json";
import { decodeTemplates, readPanel } from "@/lib/videoAnalysis/judge/digits";
import { PANEL_VARIANTS } from "@/lib/videoAnalysis/video/profiles";
import type { PanelVariant, ProfileId } from "@/types/videoAnalysis/layout";
import type { Side } from "@/types/videoAnalysis/playback";
import type { DigitTemplates, PanelReading } from "@/types/videoAnalysis/judge";
import type { GrayImage, Rect } from "@/types/videoAnalysis/video";
import { findPanelNudge, NUDGE_RANGE } from "./refine";

let templates: DigitTemplates | null = null;
/** 判定表の数字の見本（初めて使うときに復号する） */
export const digitTemplates = (): DigitTemplates => (templates ??= decodeTemplates(digitsJson as Record<string, string[]>));

/** 「JUDGE」の文字が見つからないときの、プレーサイドごとの既定の位置（基準の座標） */
export const DEFAULT_JUDGE: Record<ProfileId, { x: number; y: number }> = { "1p-stream": { x: 1061, y: 939.5 }, "1p-standard": { x: 1061, y: 939.5 }, "2p-standard": { x: 1311, y: 942 } };

/**
 * 既定の位置のほかに判定表がありうる所。1P でグラフを右端に置いた画面（曲の動画が中央）ではレーンのすぐ右、
 * 2P でグラフをレーンの隣に置いた画面（曲の動画が左端）では画面の中央寄りに来る（スキンによって 10px ほど上下する）
 */
export const OTHER_JUDGE: { x: number; y: number; side: Side }[] = [
  { x: 635, y: 939.5, side: "1P" },
  { x: 870, y: 950, side: "2P" },
  { x: 862, y: 938, side: "2P" },
];

/** 判定表がそろって読め、FAST + SLOW = GR + GD が成り立つ（＝プレー中の画面） */
export const isPlaying = (r: PanelReading) => r.gr !== null && r.gd !== null && r.fast !== null && r.slow !== null && r.pg !== null && r.fast + r.slow === r.gr + r.gd;

/** グレースケール画像の一部を切り出す */
export function crop(img: GrayImage, x: number, y: number, w: number, h: number): GrayImage {
  const data = new Uint8Array(w * h);
  for (let j = 0; j < h; j++) data.set(img.data.subarray((y + j) * img.width + x, (y + j) * img.width + x + w), j * w);
  return { width: w, height: h, data };
}

/**
 * 曲の途中の数フレームの、基準の座標の枠 area を、基準の縮尺（area.w × area.h）のグレースケールにして返す。
 * 取り出し方（動画のフレームから描く・取り出し済みの画素から切り出す）は呼ぶ側が決める
 */
export type GrabArea = (area: Rect) => GrayImage[];

/** 判定表の並び（FAST/SLOW が右か左か）と位置。playing は判定表が読めたフレームの数（0 なら判定表が映っていない） */
export type PanelLocation = { variant: PanelVariant; x: number; y: number; playing: number; error: number };

/**
 * 判定表の並びと位置を決める。「JUDGE」の文字から見た位置を出発点に、左の文字（PG: GR: …）の見本と
 * 曲の途中の数フレームを照らし合わせて位置を合わせる。
 * 左の文字はどちらの並びでも同じなので、並びは、その位置で読んだ数字が FAST + SLOW = GR + GD を満たすフレームの多い方にする
 */
export function locatePanel(grab: GrabArea, judge: { x: number; y: number }): PanelLocation {
  let best: PanelLocation = { variant: PANEL_VARIANTS["fs-right"], x: judge.x - 71, y: judge.y - 24.5, playing: -1, error: Infinity };
  for (const v of Object.values(PANEL_VARIANTS)) {
    const x0 = Math.round(judge.x + v.fromJudge.x);
    const y0 = Math.round(judge.y + v.fromJudge.y);
    const area: Rect = { x: x0 - NUDGE_RANGE, y: y0 - NUDGE_RANGE, w: v.w + 2 * NUDGE_RANGE, h: v.h + 2 * NUDGE_RANGE };
    let cand = { x: x0, y: y0, error: Infinity };
    let playing = 0;
    for (const gray of grab(area)) {
      const r = findPanelNudge(gray, v.id);
      if (isPlaying(readPanel(crop(gray, NUDGE_RANGE + r.x, NUDGE_RANGE + r.y, v.w, v.h), digitTemplates(), v.fields))) playing++;
      if (r.error < cand.error) cand = { x: x0 + r.x, y: y0 + r.y, error: r.error };
    }
    if (playing > best.playing || (playing === best.playing && cand.error < best.error)) best = { variant: v, ...cand, playing };
  }
  return best;
}

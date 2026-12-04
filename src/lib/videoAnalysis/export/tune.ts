import type { LaneMapping, SpeedSpan } from "@/types/videoAnalysis/lanes";
import { speedAt } from "@/lib/videoAnalysis/lanes/timeline";

/** 落ちてくる枠の位置を決める値（自動で求めた値を、手で合わせ直せる） */
export type FrameTune = Pick<LaneMapping, "judgeLead" | "speeds">;

/** 判定ラインからこれより近い所をつかんだときは、速さを変えない（少し動かしただけで速さが大きく変わるので） */
export const MIN_GRAB_PX = 40;
/** 1 回のドラッグで変えられる速さの倍率 */
const MAX_SCALE = 4;

/** 映像の時刻 ms が入る、速さの区間の添字 */
export function spanIndexAt(speeds: SpeedSpan[], ms: number): number {
  let k = 0;
  speeds.forEach((s, i) => {
    if (s.fromMs <= ms) k = i;
  });
  return k;
}

/**
 * 時刻 ms の区間の速さを、高さ fromY にある枠が toY に来るように変える（判定ラインの位置はそのまま）。
 * 枠はどれも判定ラインからの距離が速さに比例するので、1 つ合わせれば、同じ区間の枠はすべて合う
 * @param base ドラッグを始めたときの値
 */
export function dragSpeed(base: FrameTune, ms: number, judgeY: number, fromY: number, toY: number): FrameTune {
  const d0 = judgeY - fromY;
  if (d0 < MIN_GRAB_PX) return base;
  return scaleSpeed(base, ms, Math.min(MAX_SCALE, Math.max(1 / MAX_SCALE, (judgeY - toY) / d0)));
}

/** 時刻 ms の区間の速さを factor 倍にする（枠が判定ラインから factor 倍離れる） */
export function scaleSpeed(base: FrameTune, ms: number, factor: number): FrameTune {
  const k = spanIndexAt(base.speeds, ms);
  return { ...base, speeds: base.speeds.map((s, i) => (i === k ? { ...s, pxPerPos: s.pxPerPos * factor } : s)) };
}

/** 曲全体の枠を dy（基準の座標の px。+ で下）だけ動かす。時刻 ms の速さで、譜面の位置の差に直す */
export function shiftFrames(base: FrameTune, ms: number, dy: number): FrameTune {
  return { ...base, judgeLead: base.judgeLead + dy / speedAt(base.speeds, ms) };
}

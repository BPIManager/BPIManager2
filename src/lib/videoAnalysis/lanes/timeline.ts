import type { Note, Tempo } from "@/types/videoAnalysis/chart";
import type { LaneMapping, SpeedSpan } from "@/types/videoAnalysis/lanes";
import { posToMs } from "@bpim/textage";

/** 映像の時刻 ms の流れる速さ（1080p の px / 譜面の位置 1） */
export function speedAt(speeds: SpeedSpan[], ms: number): number {
  let s = speeds[0]!;
  for (const x of speeds) {
    if (x.fromMs > ms) break;
    s = x;
  }
  return s.pxPerPos;
}

/** 映像の時刻 ms に帯へ入るノーツが、判定ラインに届くまでの譜面の位置の差 */
export const leadAt = (m: LaneMapping, band: "a" | "b", ms: number): number => m.judgeLead + (m.judgeLineY - m.bandY[band]) / speedAt(m.speeds, ms);

/** ノーツが判定ラインに届く映像の時刻（ms）。ハンドクラップを鳴らす時刻 */
export const judgeLineTime = (note: Note, offset: number, m: LaneMapping, tempo: Tempo): number => posToMs(tempo, note.abs - m.judgeLead) + offset;

/**
 * ノーツが上の帯（band = "b" なら下の帯）に入る映像の時刻（ms）。
 * 流れる速さは帯に入るときの値で決まるので、判定ラインに届く時刻の速さから始めて、もう一度その時刻の速さで求め直す
 */
export function bandTime(note: Note, offset: number, m: LaneMapping, tempo: Tempo, band: "a" | "b" = "a"): number {
  let t = judgeLineTime(note, offset, m, tempo);
  for (let i = 0; i < 2; i++) t = posToMs(tempo, note.abs - leadAt(m, band, t)) + offset;
  return t;
}

/** 譜面のレーン → 画面のレーン（0 = 皿）。曲を通して同じ配置のとき */
export const screenLane = (lane: number, perm: number[]): number => (lane === 0 ? 0 : perm.indexOf(lane) + 1);

/** 画面のどのレーンに流れてきたか分かっているか（配置が曲の途中で変わり、帯で見つからなかったノーツは分からない） */
export const laneKnown = (note: Note, m: LaneMapping): boolean => !m.noteLanes || m.noteLanes[note.index - 1] !== null;

/** 流れてきた画面のレーン。分からないノーツは null（集計・一覧では推定のレーンに入れない） */
export const knownScreenLane = (note: Note, m: LaneMapping): number | null => (laneKnown(note, m) ? noteScreenLane(note, m) : null);

/** ノーツが流れてきた画面のレーン。配置が曲の途中で変わるときはノーツごとに調べた値、それ以外は perm から */
export const noteScreenLane = (note: Note, m: LaneMapping): number => m.noteLanes?.[note.index - 1] ?? screenLane(note.lane, m.perm);

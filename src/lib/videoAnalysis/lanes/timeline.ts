import type { Note } from "@/types/videoAnalysis/chart";
import type { LaneMapping } from "@/types/videoAnalysis/lanes";
import type { Profile } from "@/types/videoAnalysis/layout";

/** ノーツが上の帯に入る映像の時刻（ms） */
const bandTime = (note: Note, offset: number, m: LaneMapping) => note.ms + offset - m.leadMs;

/** ノーツが判定ラインに届く映像の時刻（ms）。ハンドクラップを鳴らす時刻 */
export const judgeLineTime = (note: Note, offset: number, m: LaneMapping, p: Profile): number => bandTime(note, offset, m) + (p.judgeLineY - p.bandA.y) / m.speed;

/** 譜面のレーン → 画面のレーン（0 = 皿）。曲を通して同じ配置のとき */
export const screenLane = (lane: number, perm: number[]): number => (lane === 0 ? 0 : perm.indexOf(lane) + 1);

/** ノーツが流れてきた画面のレーン。配置が曲の途中で変わるときはノーツごとに調べた値、それ以外は perm から */
export const noteScreenLane = (note: Note, m: LaneMapping): number => m.noteLanes?.[note.index - 1] ?? screenLane(note.lane, m.perm);

import type { Judge, Timing } from "./domain";
import type { JudgeCounts } from "./judge";

/** ノーツ 1 つの判定 */
export type JudgedNote = {
  index: number;
  judge: Judge;
  /** 判定表が増えたフレーム */
  frame: number;
  videoMs: number;
  /** 押した時刻のずれの推定（ms。負 = 早い）。判定表が増えたフレームの幅と、判定・FAST/SLOW の範囲が重なる所の真ん中 */
  deltaMs: number;
  /** 同じフレームで違う判定が混ざった同時押しの仲間（自分を含む）。どれがどの判定かは決まらない */
  group: number[];
  /** GR/GD のみ */
  timing: Timing | null;
};

export type Analysis = {
  /** 映像の時刻 - 譜面の時刻（判定表の更新の遅れを含む）。判定の範囲と食い違うノーツが最も少なくなるように合わせる */
  offsetMs: number;
  /** ノーツの index → 判定。ゲームが判定を出さなかったノーツ（まれ）は入らない */
  judged: Map<number, JudgedNote>;
  /** 空 POOR が出たフレーム */
  emptyPoor: number[];
  final: JudgeCounts;
};

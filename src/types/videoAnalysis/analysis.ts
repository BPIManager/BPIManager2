import type { Judge, Timing } from "./domain";
import type { JudgeCounts } from "./judge";

/** ノーツ 1 つの判定 */
export type JudgedNote = {
  index: number;
  judge: Judge;
  /** 判定表が増えたフレーム */
  frame: number;
  videoMs: number;
  /** 判定表が増えた時刻 - ノーツの時刻（映像との時差を引いたもの） */
  deltaMs: number;
  /** 同じフレームで違う判定が混ざった同時押しの仲間（自分を含む）。どれがどの判定かは決まらない */
  group: number[];
  /** GR/GD のみ */
  timing: Timing | null;
};

export type Analysis = {
  /** 映像の時刻 - 譜面の時刻（判定表の更新の遅れを含む） */
  offsetMs: number;
  judged: Map<number, JudgedNote>;
  /** 空 POOR が出たフレーム */
  emptyPoor: number[];
  final: JudgeCounts;
};

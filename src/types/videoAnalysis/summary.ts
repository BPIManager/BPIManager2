/** 判定の数え上げ */
export type Tally = { notes: number; gr: number; gd: number; bd: number; poor: number; fast: number; slow: number };

/** 同じ位置にあるノーツの組み合わせ */
export type PatternKey = "scratchChord" | "keyChord" | "keySingle" | "scratchSingle";

/** 偏りのまとめの 1 項目（文にするのは画面側。言語に合わせるため） */
export type Highlight =
  | { kind: "worstLane"; lane: number; lost: number; notes: number }
  | { kind: "timingBias"; lane: number; side: "fast" | "slow"; fast: number; slow: number }
  | { kind: "pattern"; pattern: PatternKey; rate: number };

export type TallyTable = {
  /** 画面のレーン別（0 = 皿） */
  played: Tally[];
  /** 譜面の元のレーン別 */
  original: Tally[];
  pattern: Record<PatternKey, Tally>;
};

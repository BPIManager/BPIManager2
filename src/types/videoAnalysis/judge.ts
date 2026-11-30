/** 判定表（JUDGE パネル）の欄 */
export type JudgeField = "pg" | "gr" | "gd" | "bd" | "pr" | "cb" | "fast" | "slow";

export type JudgeCounts = Record<JudgeField, number>;

/** 1 フレームの判定表の読み取り。読めない欄は null */
export type PanelReading = Record<JudgeField, number | null>;

/** 値が変わったフレームだけを並べた、判定表の推移 */
export type CountFrame = { frame: number; ms: number; counts: JudgeCounts };

/** 数字のテンプレート（数字ごとの見本。1 つは GLYPH_H × GLYPH_W のグレースケール） */
export type DigitTemplates = Record<number, Float32Array[]>;

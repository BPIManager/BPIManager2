/** 譜面の難易度 */
export type Difficulty = "BEGINNER" | "NORMAL" | "HYPER" | "ANOTHER" | "LEGGENDARIA";

/** ノーツごとの判定。poor は見逃し POOR（空 POOR はノーツに付かない） */
export type Judge = "pg" | "gr" | "gd" | "bd" | "poor";

/** GREAT と GOOD に付く早い・遅い。"?" は同じフレームで FAST と SLOW が両方増えて決まらないもの */
export type Timing = "fast" | "slow" | "?";

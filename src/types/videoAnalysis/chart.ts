import type { Difficulty } from "./domain";

/** 譜面のノーツ。lane は 0 = 皿、1〜7 = 鍵盤（textage の元の配置） */
export type Note = {
  /** 1 始まりの通し番号（判定される順） */
  index: number;
  measure: number;
  /** 小節内の位置。4/4 の 1 小節 = 128、1 拍 = 32 */
  pos: number;
  lane: number;
  /** 曲の頭からの位置（1 拍 = 32。小節の頭の位置 + pos） */
  abs: number;
  /** 曲の頭を 0 とした時刻（ms） */
  ms: number;
};

/** 位置 ↔ 時刻 の対応。pos[i]（曲の頭からの位置）から次の区間までは bpm[i]、その頭の時刻が ms[i] */
export type Tempo = { pos: number[]; ms: number[]; bpm: number[] };

export type Chart = {
  title: string;
  artist: string;
  bpm: string;
  /** textage が宣言しているノーツ数 */
  notesDeclared: number;
  /** 小節番号 → 長さ（4/4 = 128） */
  measureLens: Record<number, number>;
  /** 小節番号 → 小節の頭の時刻（曲の頭を 0 とした ms。BPM の変わり目も反映） */
  measureMs: Record<number, number>;
  /** BPM の変わり目（ノーツの流れる速さは BPM に比例するので、画面上の位置は時刻ではなく譜面の位置で決まる） */
  tempo: Tempo;
  notes: Note[];
};

/** textage の曲一覧の 1 曲 */
export type TextageSong = {
  tag: string;
  version: number;
  genre: string;
  artist: string;
  title: string;
  subtitle: string;
};

/** textage の譜面の指定（URL の ?1AC00 の部分） */
export type ChartRef = {
  song: TextageSong;
  difficulty: Difficulty;
  level: number;
};

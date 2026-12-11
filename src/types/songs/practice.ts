import type { ElementId, Section } from "@bpim/chart-detect";

/** 練習曲の 1 譜面 */
export interface PracticeSong {
  /** allSongs の songId */
  songId: number;
  /** BPI の対象（☆11・12）なら songs の songId。なければ null */
  bpiSongId: number | null;
  title: string;
  difficulty: string;
  difficultyLevel: number;
  notes: number;
  bpm: string;
  textage: string;
  /** 要素の強さ。☆12 の譜面と比べた位置（0〜100） */
  strength: number;
  /** 強い小節の割合（0〜1） */
  share: number;
  /** 選んだ要素が、その譜面の主な要素か */
  isMain: boolean;
  /** その要素が強い区間（強い順） */
  sections: Section[];
}

export interface PracticeSongsResponse {
  element: ElementId;
  items: PracticeSong[];
}

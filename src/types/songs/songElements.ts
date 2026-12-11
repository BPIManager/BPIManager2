import type { ElementId, Section } from "@bpim/chart-detect";
import type { PracticeSong } from "@/types/songs/practice";

/** 要素 → 強い小節の割合（0〜1）。解析していない譜面は null */
export type SongElements = Partial<Record<ElementId, number>> | null;

/** 1 譜面の要素 1 つ */
export interface SongElement {
  element: ElementId;
  /** ☆12 の譜面と比べた強さの位置（0〜100。90 なら上位 10%） */
  strength: number;
  /** 強い小節の割合（0〜1） */
  share: number;
  /** その譜面の主な要素か */
  isMain: boolean;
  /** 強い区間（強い順） */
  sections: Section[];
}

/** 要素ごとの練習曲 */
export interface SongPracticeGroup {
  element: ElementId;
  songs: PracticeSong[];
}

export interface SongElementsResponse {
  /** 譜面の textage の URL（score/ より後） */
  textage: string;
  /** 割合が大きい順 */
  elements: SongElement[];
  practice: SongPracticeGroup[];
}

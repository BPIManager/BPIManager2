import type { ElementId } from "@bpim/chart-detect";
import type { SongElements } from "@/types/songs/songElements";

export interface SongListItem {
  songId: number;
  title: string;
  difficulty: string;
  difficultyLevel: number;
  notes: number;
  bpm: string;
  textage: string;
  wrScore: number | null;
  kaidenAvg: number | null;
  coef: number | null;
  /** V2(分布ベース)算出用。ALS対象外・未計算の曲は null */
  mu: number | null;
  sigma: number | null;
  residualVar: number | null;
  elements: SongElements;
}

export type SongListResponse = SongListItem[];

export interface SimilarSongItem {
  songId: number;
  title: string;
  difficulty: string;
  difficultyLevel: number;
  notes: number;
  bpm: string;
  textage: string;
  elements: SongElements;
  /** どちらの譜面でも主な要素になっているもの */
  common: ElementId[];
  /** よく似ていると言い切れるか */
  confident: boolean;
  /** 小さいほど似ている */
  distance: number;
}

export type SimilarSongsResponse = SimilarSongItem[];

/** 似ている曲のまとまり。共通する主な要素か、共通する要素がなければ other */
export type SimilarGroupKey = ElementId | "other";

export interface SimilarGroup {
  group: SimilarGroupKey;
  count: number;
}

/** 要素ごと。同じ曲が複数のまとまりに入ることもある */
export type SimilarGroupsResponse = SimilarGroup[];

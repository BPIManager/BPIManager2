import { User as FirebaseUser } from "firebase/auth";
import type { PatternsPage } from "@/types/songs/patterns";
import { fetcherV2, type FetchError } from "@/services/swr/fetchV2";

export function fetchSongPatternsPage(
  url: string,
  fbUser: FirebaseUser | null,
): Promise<PatternsPage> {
  return fetcherV2([url, fbUser]);
}

export interface PatternSearchResponse {
  score: number;
  rank: number;
  topRatio: number;
  total: number;
}

/** 並びの順位を探す。譜面のデータが無いとき（404）は null */
export async function fetchPatternSearch(
  url: string,
): Promise<PatternSearchResponse | null> {
  try {
    return await fetcherV2<PatternSearchResponse | null>(url);
  } catch (error) {
    if ((error as FetchError).status === 404) return null;
    throw error;
  }
}

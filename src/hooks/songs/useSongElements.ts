import useSWR from "swr";
import { API_V2_PREFIX } from "@/constants/logic/apiEndpoints";
import { fetcherV2 } from "@/services/swr/fetchV2";
import type { SongElementsResponse } from "@/types/songs/songElements";

/** 1 譜面の要素の強さと、その練習曲 */
export const useSongElements = (songId: number | null) => {
  const { data, isLoading, error } = useSWR<SongElementsResponse>(songId !== null ? `${API_V2_PREFIX}/songs/${songId}/elements` : null, fetcherV2, { revalidateOnFocus: false });
  return { textage: data?.textage ?? null, elements: data?.elements ?? [], practice: data?.practice ?? [], isLoading, isError: error };
};

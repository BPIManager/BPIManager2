import { API_V2_PREFIX } from "@/constants/logic/apiEndpoints";
import useSWR from "swr";
import { fetcherV2 } from "@/services/swr/fetchV2";
import { useInfiniteListV2 } from "@/services/swr/useInfinite";
import type { SimilarGroupKey, SimilarGroupsResponse, SimilarSongItem, SimilarSongsResponse } from "@/types/songs/songInfo";

const PAGE_SIZE = 20;

const getItems = (page: SimilarSongsResponse) => page;
const isLastPage = (page: SimilarSongsResponse) => page.length < PAGE_SIZE;

/** 似ている曲の、共通する要素ごとの数 */
export const useSimilarGroups = (songId: number, version: string) => {
  const { data, isLoading, error } = useSWR<SimilarGroupsResponse>(`${API_V2_PREFIX}/songs/${songId}/similar-groups?version=${version}`, fetcherV2, { revalidateOnFocus: false });
  return { groups: data ?? [], isLoading, isError: error };
};

/** 1 つのまとまりの、似ている曲（似ている順）。続きは setSize で読み足す */
export const useSimilarSongs = (songId: number, version: string, group: SimilarGroupKey) =>
  useInfiniteListV2<SimilarSongsResponse, SimilarSongItem>((index) => `${API_V2_PREFIX}/songs/${songId}/similar?version=${version}&group=${group}&limit=${PAGE_SIZE}&offset=${index * PAGE_SIZE}`, {
    getItems,
    isLastPage,
    revalidateOnFocus: false,
    revalidateFirstPage: false,
  });

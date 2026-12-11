import { API_V2_PREFIX } from "@/constants/logic/apiEndpoints";
import { useInfiniteListV2 } from "@/services/swr/useInfinite";
import type { SimilarSongItem, SimilarSongsResponse } from "@/types/songs/songInfo";

const PAGE_SIZE = 20;

const getItems = (page: SimilarSongsResponse) => page;
const isLastPage = (page: SimilarSongsResponse) => page.length < PAGE_SIZE;

/** 似ている曲（似ている順）。続きは setSize で読み足す */
export const useSimilarSongs = (songId: number, version: string) =>
  useInfiniteListV2<SimilarSongsResponse, SimilarSongItem>((index) => `${API_V2_PREFIX}/songs/${songId}/similar?version=${version}&limit=${PAGE_SIZE}&offset=${index * PAGE_SIZE}`, {
    getItems,
    isLastPage,
    revalidateOnFocus: false,
    revalidateFirstPage: false,
  });

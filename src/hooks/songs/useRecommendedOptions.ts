import { API_V2_PREFIX } from "@/constants/logic/apiEndpoints";
import { useInfiniteListV2 } from "@/services/swr/useInfinite";
import type { PlayOption, PlaySideKey } from "@/types/songs/playOptions";
import type { RecommendedOptionsResponse, RecommendedOptionSong } from "@/types/songs/recommendedOptions";

const PAGE_SIZE = 30;

const getItems = (page: RecommendedOptionsResponse) => page.items;
const isLastPage = (page: RecommendedOptionsResponse) => page.items.length < PAGE_SIZE;

interface Params {
  option: PlayOption;
  side: PlaySideKey;
  levels: readonly number[];
  difficulties: readonly string[];
}

/** 選んだオプションをすすめる譜面（すすめる順）。続きは setSize で読み足す */
export const useRecommendedOptions = ({ option, side, levels, difficulties }: Params) => {
  const query = new URLSearchParams([["option", option], ["side", side], ...levels.map((l) => ["level", String(l)]), ...difficulties.map((d) => ["difficulty", d])]);
  const { data, ...rest } = useInfiniteListV2<RecommendedOptionsResponse, RecommendedOptionSong>(
    (index) => (levels.length > 0 ? `${API_V2_PREFIX}/songs/recommended-options?${query}&limit=${PAGE_SIZE}&offset=${index * PAGE_SIZE}` : null),
    { getItems, isLastPage, revalidateOnFocus: false, revalidateFirstPage: false },
  );
  return { ...rest, total: data?.[0]?.total ?? null };
};

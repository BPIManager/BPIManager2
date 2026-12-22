import useSWR from "swr";
import { API_V2_PREFIX } from "@/constants/logic/apiEndpoints";
import { fetcherV2 } from "@/services/swr/fetchV2";
import type { RecommendedPlayOptionsResponse } from "@/types/songs/playOptions";

/** 全譜面のおすすめのオプション。enabled のときだけ取得する */
export const useRecommendedPlayOptions = (enabled: boolean) => {
  const { data, error, isLoading } = useSWR<RecommendedPlayOptionsResponse, Error>(enabled ? `${API_V2_PREFIX}/songs/play-options` : null, fetcherV2, {
    revalidateOnFocus: false,
  });
  return { items: data?.items, error, isLoading };
};

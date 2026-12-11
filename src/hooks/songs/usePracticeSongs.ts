import useSWR from "swr";
import type { ElementId } from "@bpim/chart-detect";
import { API_V2_PREFIX } from "@/constants/logic/apiEndpoints";
import { fetcherV2 } from "@/services/swr/fetchV2";
import type { PracticeSongsResponse } from "@/types/songs/practice";

/** 指定した要素が強い譜面（強い順） */
export const usePracticeSongs = (element: ElementId, levels: readonly number[]) => {
  const { data, isLoading, error } = useSWR<PracticeSongsResponse>(
    levels.length > 0 ? `${API_V2_PREFIX}/songs/practice?element=${element}&levels=${levels.join(",")}` : null,
    fetcherV2,
    { revalidateOnFocus: false },
  );
  return { songs: data?.items ?? [], isLoading, isError: error };
};

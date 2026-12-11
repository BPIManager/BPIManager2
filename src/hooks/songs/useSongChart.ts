import useSWRImmutable from "swr/immutable";
import { fetchSongChart } from "@/services/swr/songs/chart";
import { textagePagePath } from "@/utils/songs/links";

/** 譜面と、その要素の解析結果。textage の URL がない曲は noPage が true */
export const useSongChart = (textage: string | null, difficulty: string) => {
  const page = textage ? textagePagePath(textage) : null;
  const { data, isLoading, error } = useSWRImmutable(page ? (["songChart", page, difficulty] as const) : null, fetchSongChart, { shouldRetryOnError: false });
  return { data, isLoading, isError: error, noPage: !page };
};

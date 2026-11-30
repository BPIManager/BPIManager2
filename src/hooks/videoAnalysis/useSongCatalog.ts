import useSWRImmutable from "swr/immutable";
import { fetchLevels, fetchTitles } from "@/lib/videoAnalysis/chart/fetch";
import { indexSongs } from "@/lib/videoAnalysis/chart/search";

/** textage の曲一覧（検索用に正規化したもの）と、譜面ごとのレベル。ページを開いている間は取り直さない */
export function useSongCatalog() {
  const { data, error, isLoading } = useSWRImmutable("videoAnalysis/textageCatalog", async () => {
    const [songs, levels] = await Promise.all([fetchTitles(), fetchLevels()]);
    return { index: indexSongs(songs), levels };
  });
  return { catalog: data ?? null, error: error ? String(error) : null, isLoading };
}

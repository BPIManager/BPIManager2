import { useRouter } from "next/router";
import { CHART_ELEMENTS, type ElementId } from "@bpim/chart-detect";
import FetchErrorState from "@/components/partials/common/ErrorStates/FetchErrorState";
import { useSongChart } from "@/hooks/songs/useSongChart";
import type { SongListItem } from "@/types/songs/songInfo";
import ChartTabSkeleton from "./skeleton";
import ChartBrowser from "./ChartBrowser";

interface ChartTabProps {
  song: SongListItem;
}

/** 譜面タブ。練習曲から開いたときは、選んだ要素（element）と小節（measure）を目立たせる */
function ChartTab({ song }: ChartTabProps) {
  const { query } = useRouter();
  const { data, isLoading, isError, noPage } = useSongChart(song.textage, song.difficulty);

  if (noPage) return <p className="py-8 text-center text-sm text-bpim-muted">この曲の譜面は、まだ textage にありません</p>;
  if (isError) return <FetchErrorState error={isError} className="min-h-64" />;
  if (isLoading || !data) return <ChartTabSkeleton />;

  const element = CHART_ELEMENTS.find((e): e is ElementId => e === query.element);
  const measure = Number(query.measure);
  return <ChartBrowser key={song.songId} data={data} element={element} measure={measure >= 1 ? measure : undefined} />;
}

export default ChartTab;

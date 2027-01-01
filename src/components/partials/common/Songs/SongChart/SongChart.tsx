import type { ElementId } from "@bpim/chart-detect";
import type { ChartFocus } from "@/components/partials/common/Charts/ChartView";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import { useUser } from "@/contexts/users/UserContext";
import { useSongChart } from "@/hooks/songs/useSongChart";
import { useSongNotes } from "@/hooks/songs/useSongNotes";
import { type ChartGuide, chartGuidePath } from "@/utils/songs/chartMarks";
import ChartBrowser from "./ChartBrowser";
import SongChartSkeleton from "./skeleton";
import EmptyState from "@/components/ui/complex/feedback/empty-state/empty-state";
import Box from "@/components/ui/complex/layout/box/box";

interface SongChartProps {
  /** songs の songId。楽曲ページのない譜面（☆10 など）は null で、コメントは出さない */
  songId: number | null;
  textage: string;
  difficulty: string;
  /** はじめに選んでおく要素 */
  element?: ElementId;
  /** はじめに見せる小節 */
  measure?: number;
  /** 譜面の外から目立たせる所 */
  jump?: ChartFocus | null;
  /** 鍵盤を入れ替えて見せる 1P の並び */
  pattern?: string;
  /** サイドによらずこの配置番号で見せる */
  ticket?: string;
  /** 当たり配置と、譜面の上で目立たせる所。pattern・ticket より優先する */
  guide?: ChartGuide | null;
}

function SongChart({
  songId,
  textage,
  difficulty,
  element,
  measure,
  jump,
  pattern,
  ticket,
  guide,
}: SongChartProps) {
  const { fbUser } = useUser();
  const { data, isLoading, isError, noPage } = useSongChart(
    textage,
    difficulty,
  );
  const { notes, createNote, toggleUpvote } = useSongNotes(
    songId,
    fbUser ?? null,
  );

  if (noPage)
    return (
      <EmptyState
        size="compact"
        title="この曲の譜面は、まだ textage にありません"
      />
    );
  if (isError)
    return (
      <Box asChild minH={64}>
        <FetchErrorState error={isError} />
      </Box>
    );
  if (isLoading || !data) return <SongChartSkeleton />;

  return (
    <ChartBrowser
      key={`${songId}-${textage}-${element}-${measure}-${guide ? chartGuidePath(0, guide) : ""}`}
      data={data}
      element={element}
      measure={measure}
      jump={jump}
      pattern={pattern}
      ticket={ticket}
      guide={guide}
      comments={
        songId === null
          ? undefined
          : {
              notes,
              isLoggedIn: !!fbUser,
              onCreate: createNote,
              onToggleUpvote: (n) => toggleUpvote(n.id, n.upvoted),
            }
      }
    />
  );
}

export default SongChart;

import type { ElementId } from "@bpim/chart-detect";
import type { ChartFocus } from "@/components/partials/common/Charts/ChartView";
import FetchErrorState from "@/components/partials/common/ErrorStates/FetchErrorState";
import { useUser } from "@/contexts/users/UserContext";
import { useSongChart } from "@/hooks/songs/useSongChart";
import { useSongNotes } from "@/hooks/songs/useSongNotes";
import ChartBrowser from "./ChartBrowser";
import SongChartSkeleton from "./skeleton";
import Text from "@/components/ui/complex/typography/text";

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
      <Text paddingY="4xl" as="p" variant="muted" align="center">
        この曲の譜面は、まだ textage にありません
      </Text>
    );
  if (isError) return <FetchErrorState error={isError} className="min-h-64" />;
  if (isLoading || !data) return <SongChartSkeleton />;

  return (
    <ChartBrowser
      key={`${songId}-${textage}-${element}-${measure}`}
      data={data}
      element={element}
      measure={measure}
      jump={jump}
      pattern={pattern}
      ticket={ticket}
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

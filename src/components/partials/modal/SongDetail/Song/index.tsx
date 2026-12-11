import FetchErrorState from "@/components/partials/common/ErrorStates/FetchErrorState";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import { useSimilarSongs } from "@/hooks/songs/useSimilarSongs";
import { useSongElements } from "@/hooks/songs/useSongElements";
import { usePredictedScore } from "@/hooks/stats/usePredictedScore";
import SongTabSkeleton from "./skeleton";
import SongTabView from "./ui";

const SIMILAR_LIMIT = 5;

interface SongTabProps {
  songId: number;
  level: number;
  version?: string;
  /** 予想スコアを出す人。exScore はこの人の今のスコア */
  owner?: { userId: string; userName?: string };
  exScore: number | null;
}

/** 楽曲の予想スコア・傾向・類似楽曲・練習曲 */
function SongTab({ songId, level, version = latestVersion, owner, exScore }: SongTabProps) {
  const { elements, practice, isLoading, isError } = useSongElements(songId);
  const { similar, isLoading: isSimilarLoading } = useSimilarSongs(songId, version, SIMILAR_LIMIT);
  const { data: prediction, isLoading: isPredictionLoading } = usePredictedScore(owner?.userId, version, songId);

  if (isError) return <FetchErrorState error={isError} className="min-h-64" />;
  if (isLoading || isSimilarLoading || isPredictionLoading) return <SongTabSkeleton />;
  return <SongTabView songId={songId} level={level} elements={elements} similar={similar} practice={practice} prediction={prediction} ownerName={owner?.userName} exScore={exScore} />;
}

export default SongTab;

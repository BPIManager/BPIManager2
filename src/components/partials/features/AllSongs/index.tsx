"use client";

import ScoreListView from "@/components/partials/common/Table/ScoreListView";
import { useAllScores } from "@/hooks/allScores/useAllScores";
import { useAllScoresCompare } from "@/hooks/allScores/useAllScoresCompare";
import { useAllUnplayedScores } from "@/hooks/allScores/useAllUnplayedScores";
import {
  useIncludeUnplayed,
  useScoreListSongs,
} from "@/hooks/table/useScoreListSongs";
import { useSongFilter } from "@/hooks/table/useSongFilter";
import { ALL_DIFFICULTIES, ALL_LEVELS } from "@/constants/iidx/songLevels";
import { SCORE_LIST_DEFAULT_PLAY_STATE } from "@/utils/songs/playState";

const DEFAULT_FILTERS: Parameters<typeof useSongFilter>[1] = {
  levels: ALL_LEVELS,
  difficulties: ALL_DIFFICULTIES,
  sortKey: "level",
  isMyPlayed: SCORE_LIST_DEFAULT_PLAY_STATE,
};

/** 全曲（☆10 以下を含む）の、自分のスコア一覧 */
const AllSongsTable = ({
  userId,
  version,
}: {
  userId: string | undefined;
  version?: string;
}) => {
  const includeUnplayed = useIncludeUnplayed();
  const played = useAllScores(userId, version);
  const unplayed = useAllUnplayedScores(
    includeUnplayed ? userId : undefined,
    version,
  );
  const list = useScoreListSongs(played, unplayed, includeUnplayed);
  const filter = useSongFilter(list.songs, DEFAULT_FILTERS, "all");
  const compare = useAllScoresCompare(
    userId,
    played.currentVersion,
    filter.params.compareVersion,
  );

  return (
    <ScoreListView
      songs={list.songs}
      isLoading={list.isLoading}
      error={list.error}
      currentVersion={played.currentVersion}
      filter={filter}
      compare={compare}
      preset="allSongs"
      metric="rate"
      pageSizeSelectable
      detail={{ userId, songDomain: "allSongs", onSaved: list.refresh }}
    />
  );
};

export default AllSongsTable;

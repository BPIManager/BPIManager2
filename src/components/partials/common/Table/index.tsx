"use client";

import { useMemo } from "react";
import type { GoalSongStep } from "@/types/songs/goal";
import type { SongTendency } from "@/types/songs/tendency";
import { pickGoalSongs } from "@/utils/goals/progress";
import { pickTendencySongs } from "@/utils/stats/elementTendency";
import { useSongFilter } from "@/hooks/table/useSongFilter";
import {
  useIncludeUnplayed,
  useScoreListSongs,
} from "@/hooks/table/useScoreListSongs";
import { useUserScores } from "@/hooks/table/useUserScores";
import { useUnplayedScores } from "@/hooks/table/useUnplayedScores";
import { useCompareScores } from "@/hooks/table/useCompareScores";
import { SCORE_LIST_DEFAULT_PLAY_STATE } from "@/utils/songs/playState";
import { useUser } from "@/contexts/users/UserContext";
import { useProfile } from "@/hooks/users/useProfile";
import ScoreListView from "./ScoreListView";

const DEFAULT_FILTERS = { isMyPlayed: SCORE_LIST_DEFAULT_PLAY_STATE };
const GOAL_DEFAULT_FILTERS = {
  ...DEFAULT_FILTERS,
  sortKey: "goalOrder",
  sortOrder: "asc",
} as const;
const TENDENCY_DEFAULT_FILTERS = {
  ...DEFAULT_FILTERS,
  sortKey: "tendencyStrength",
  sortOrder: "desc",
} as const;

const SongsTable = ({
  userId,
  version,
  goalSteps,
  tendencies,
  onScoreSaved,
  embedded,
}: {
  userId: string | undefined;
  version?: string;
  /** 指定すると目標に含まれる曲だけを出し、各曲に目標までの距離を表示する */
  goalSteps?: GoalSongStep[];
  /** 指定すると含まれる曲だけを出し、各曲に要素の強さと予想スコアを表示する（songId → 値） */
  tendencies?: Map<number, SongTendency>;
  onScoreSaved?: () => void;
  /** モーダルの中に置く */
  embedded?: boolean;
}) => {
  const { fbUser } = useUser();
  const { profile } = useProfile(userId);
  const isOtherUser = !!userId && !!fbUser && userId !== fbUser.uid;

  const includeUnplayed = useIncludeUnplayed();
  const played = useUserScores(userId, version);
  const unplayed = useUnplayedScores(
    includeUnplayed ? userId : undefined,
    version,
  );
  const list = useScoreListSongs(played, unplayed, includeUnplayed);

  const songs = useMemo(() => {
    const all = list.songs;
    if (all && goalSteps) return pickGoalSongs(all, goalSteps);
    return all && tendencies ? pickTendencySongs(all, tendencies) : all;
  }, [list.songs, goalSteps, tendencies]);

  const filter = useSongFilter(
    songs,
    goalSteps
      ? GOAL_DEFAULT_FILTERS
      : tendencies
        ? TENDENCY_DEFAULT_FILTERS
        : DEFAULT_FILTERS,
  );
  const compare = useCompareScores(
    userId,
    played.currentVersion,
    filter.params.compareVersion,
  );

  return (
    <ScoreListView
      songs={songs}
      isLoading={list.isLoading}
      error={list.error}
      currentVersion={played.currentVersion}
      filter={filter}
      embedded={embedded}
      compare={compare}
      preset={goalSteps ? "goal" : tendencies ? "tendency" : "scoreList"}
      detail={{
        userId,
        songDomain: "bpi",
        onSaved: () => {
          list.refresh();
          onScoreSaved?.();
        },
        subjectUser: isOtherUser
          ? { userId, userName: profile?.userName ?? "" }
          : undefined,
        scoreOwnerId: userId,
      }}
    />
  );
};

export default SongsTable;

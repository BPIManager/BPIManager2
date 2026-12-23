"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/router";
import { SongWithScore } from "@/types/songs/score";
import type { GoalSongStep } from "@/types/songs/goal";
import type { SongTendency } from "@/types/songs/tendency";
import { pickGoalSongs } from "@/utils/goals/progress";
import { pickTendencySongs } from "@/utils/stats/elementTendency";
import { TENDENCY_LEVEL } from "@/constants/iidx/songElements";
import { useSongFilter } from "@/hooks/table/useSongFilter";
import { useMergedCompareSongs } from "@/hooks/table/useMergedCompareSongs";
import SongFilterBar from "@/components/partials/common/Songs/Filter/ui";
import SongList from "./ui";
import CustomPagination from "@/components/partials/common/ListControls/Pagination/ui";
import SongDetailView from "@/components/partials/modal/SongDetail";
import { useUserScores } from "@/hooks/table/useUserScores";
import { useUnplayedScores } from "@/hooks/table/useUnplayedScores";
import {
  SCORE_LIST_DEFAULT_PLAY_STATE,
  needsUnplayedSongs,
} from "@/utils/songs/playState";
import { useCompareScores } from "@/hooks/table/useCompareScores";
import { NoDataAlert } from "@/components/partials/common/DashBoard/NoData";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import SongListSkeleton from "./skeleton";
import AdvancedFilterModal from "@/components/partials/common/Songs/AdvancedFilter/ui";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useTranslation } from "@/hooks/common/useTranslation";
import { useUser } from "@/contexts/users/UserContext";
import { useProfile } from "@/hooks/users/useProfile";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";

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
const TENDENCY_LEVELS = [TENDENCY_LEVEL];

const SongsTable = ({
  userId,
  version,
  goalSteps,
  tendencies,
  onScoreSaved,
}: {
  userId: string | undefined;
  version?: string;
  /** 指定すると目標に含まれる曲だけを出し、各曲に目標までの距離を表示する */
  goalSteps?: GoalSongStep[];
  /** 指定すると含まれる曲だけを出し、各曲に要素の強さと予想スコアを表示する（songId → 値） */
  tendencies?: Map<number, SongTendency>;
  onScoreSaved?: () => void;
}) => {
  const { t } = useTranslation();
  const { fbUser } = useUser();
  const { profile } = useProfile(userId);
  const isOtherUser = !!userId && !!fbUser && userId !== fbUser.uid;
  const [selectedSong, setSelectedSong] = useState<SongWithScore | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);

  const {
    songs: playedSongs,
    error,
    isLoading: playedLoading,
    currentVersion,
    refresh,
  } = useUserScores(userId, version);

  // プレイ状態が「未プレイ」「すべて」（既定）のときだけ、未プレイ曲（EX・BPIなし）も取得して一覧に加える
  const { query, isReady } = useRouter();
  const includeUnplayed = isReady && needsUnplayedSongs(query.isMyPlayed);
  const {
    songs: unplayedSongs,
    error: unplayedError,
    isLoading: unplayedLoading,
    refresh: refreshUnplayed,
  } = useUnplayedScores(includeUnplayed ? userId : undefined, version);

  const songs = useMemo(() => {
    const all =
      playedSongs && includeUnplayed
        ? [...playedSongs, ...(unplayedSongs ?? [])]
        : playedSongs;
    if (all && goalSteps) return pickGoalSongs(all, goalSteps);
    return all && tendencies ? pickTendencySongs(all, tendencies) : all;
  }, [playedSongs, unplayedSongs, includeUnplayed, goalSteps, tendencies]);
  const isLoading = playedLoading || (includeUnplayed && unplayedLoading);

  const {
    params,
    updateParams,
    page,
    setPage,
    pageSize,
    totalCount,
    visibleSongs: rawVisible,
    isFilterLoading,
    filterError,
  } = useSongFilter(
    songs,
    goalSteps
      ? GOAL_DEFAULT_FILTERS
      : tendencies
        ? TENDENCY_DEFAULT_FILTERS
        : DEFAULT_FILTERS,
  );

  const { compareData, compareError, isCompareLoading } = useCompareScores(
    userId,
    currentVersion,
    params.compareVersion,
  );

  const { mergedVisible } = useMergedCompareSongs(
    songs,
    rawVisible,
    compareData,
    params.compareVersion,
  );

  if (!isLoading && (error || (includeUnplayed && unplayedError) || !songs)) {
    return <FetchErrorState error={error ?? unplayedError} />;
  }

  const showCompareLoading =
    isCompareLoading &&
    params.compareVersion &&
    params.compareVersion !== "none";
  const showCompareError =
    !isCompareLoading &&
    compareError &&
    params.compareVersion &&
    params.compareVersion !== "none";

  return (
    <Flex w="full" minH="svh" direction="col" pad="none">
      <SongFilterBar
        params={params}
        onParamsChange={updateParams}
        totalCount={totalCount}
        onOpenAdvancedFilter={() => setIsAdvancedOpen(true)}
        withSelfCompare
        withScoreRate
        withPlayStateFilter
        // 目標の進捗は最新バージョンのスコアで測るため、表示バージョンは切り替えさせない
        disableVersionSelect={!!goalSteps || !!tendencies}
        withGoalSort={!!goalSteps}
        withTendencySort={!!tendencies}
        levelItems={tendencies ? TENDENCY_LEVELS : undefined}
        currentVersion={currentVersion}
      />

      {!isLoading && songs && songs.length === 0 && (
        <Box pad="lg">
          <NoDataAlert />
        </Box>
      )}

      {showCompareLoading && (
        <Surface
          display="flex"
          variant="divided"
          padding="sm"
          align="center"
          justify="center"
          gap={2}
          textStyle="body"
          tone="muted"
        >
          <LoadingSpinner size="xs" />
          {t("table.loadingPrevVersion")}
        </Surface>
      )}

      {showCompareError && (
        <Surface
          display="flex"
          variant="divided"
          padding="sm"
          align="center"
          justify="center"
          gap={2}
          textStyle="bodyStrong"
          tone="danger"
        >
          {t("common.error.fetchFailed")}
        </Surface>
      )}

      <Box as="main" flex={1}>
        {isLoading || isFilterLoading ? (
          <SongListSkeleton />
        ) : filterError ? (
          <FetchErrorState error={filterError} />
        ) : (
          <SongList
            songs={mergedVisible}
            compareVersion={params.compareVersion}
            onSongSelect={(song) => {
              setSelectedSong(song);
              setIsDetailOpen(true);
            }}
          />
        )}
      </Box>

      <AdvancedFilterModal
        isOpen={isAdvancedOpen}
        onClose={() => setIsAdvancedOpen(false)}
        params={params}
        onParamsChange={updateParams}
        withPlayState
      />

      {isDetailOpen && selectedSong && (
        <SongDetailView
          song={selectedSong}
          isOpen={isDetailOpen}
          onClose={() => setIsDetailOpen(false)}
          userId={userId}
          version={currentVersion}
          songDomain="bpi"
          onSaved={() => {
            void refresh();
            if (includeUnplayed) void refreshUnplayed();
            onScoreSaved?.();
          }}
          subjectUser={
            isOtherUser
              ? { userId, userName: profile?.userName ?? "" }
              : undefined
          }
          scoreOwnerId={userId}
        />
      )}

      <CustomPagination
        count={totalCount}
        pageSize={pageSize}
        page={page}
        onPageChange={setPage}
      />
    </Flex>
  );
};

export default SongsTable;

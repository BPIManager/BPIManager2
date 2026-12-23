"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/router";
import SongListSkeleton from "@/components/partials/common/Table/skeleton";
import CustomPagination from "@/components/partials/common/ListControls/Pagination/ui";
import { SongWithScore } from "@/types/songs/score";
import SongFilterBar from "@/components/partials/common/Songs/Filter/ui";
import AdvancedFilterModal from "@/components/partials/common/Songs/AdvancedFilter/ui";
import SongList from "@/components/partials/common/Table/ui";
import SongDetailView from "@/components/partials/modal/SongDetail";
import { NoDataAlert } from "@/components/partials/common/DashBoard/NoData";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import { useAllScores } from "@/hooks/allScores/useAllScores";
import { useAllUnplayedScores } from "@/hooks/allScores/useAllUnplayedScores";
import {
  SCORE_LIST_DEFAULT_PLAY_STATE,
  needsUnplayedSongs,
} from "@/utils/songs/playState";
import { useAllScoresCompare } from "@/hooks/allScores/useAllScoresCompare";
import { useSongFilter } from "@/hooks/table/useSongFilter";
import { useMergedCompareSongs } from "@/hooks/table/useMergedCompareSongs";
import { ALL_DIFFICULTIES, ALL_LEVELS } from "@/constants/iidx/songLevels";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";

const AllSongsTable = ({
  userId,
  version,
}: {
  userId: string | undefined;
  version?: string;
}) => {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<SongWithScore | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);

  const {
    songs: playedSongs,
    error,
    isLoading: playedLoading,
    currentVersion,
    refresh,
  } = useAllScores(userId, version);

  // プレイ状態が「未プレイ」「すべて」（既定）のときだけ、未プレイ曲も取得して一覧に加える
  const { query, isReady } = useRouter();
  const includeUnplayed = isReady && needsUnplayedSongs(query.isMyPlayed);
  const {
    songs: unplayedSongs,
    error: unplayedError,
    isLoading: unplayedLoading,
    refresh: refreshUnplayed,
  } = useAllUnplayedScores(includeUnplayed ? userId : undefined, version);

  const songs = useMemo(
    () =>
      playedSongs && includeUnplayed
        ? [...playedSongs, ...(unplayedSongs ?? [])]
        : playedSongs,
    [playedSongs, unplayedSongs, includeUnplayed],
  );
  const isLoading = playedLoading || (includeUnplayed && unplayedLoading);

  const {
    params,
    updateParams,
    page,
    setPage,
    pageSize,
    setPageSize,
    totalCount,
    visibleSongs: rawVisible,
    isFilterLoading,
    filterError,
  } = useSongFilter(songs, {
    levels: ALL_LEVELS,
    difficulties: ALL_DIFFICULTIES,
    sortKey: "level",
    isMyPlayed: SCORE_LIST_DEFAULT_PLAY_STATE,
  });

  const { compareData, compareError, isCompareLoading } = useAllScoresCompare(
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
        withPlayStateFilter
        withScoreRate
        currentVersion={currentVersion}
        levelItems={ALL_LEVELS}
        difficultyItems={ALL_DIFFICULTIES}
        excludeSortKeys={["bpi"]}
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
            metric="rate"
            onSongSelect={(s) => {
              setSelected(s);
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

      {isDetailOpen && selected && (
        <SongDetailView
          song={selected}
          isOpen={isDetailOpen}
          onClose={() => setIsDetailOpen(false)}
          userId={userId}
          version={currentVersion}
          songDomain="allSongs"
          onSaved={() => {
            void refresh();
            if (includeUnplayed) void refreshUnplayed();
          }}
        />
      )}

      <CustomPagination
        count={totalCount}
        pageSize={pageSize}
        page={page}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
      />
    </Flex>
  );
};

export default AllSongsTable;

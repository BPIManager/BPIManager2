"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/router";
import SongListSkeleton from "@/components/partials/common/Table/skeleton";
import CustomPagination from "@/components/partials/common/ListControls/Pagination/ui";
import { SongWithScore } from "@/types/songs/score";
import SongFilterBar from "@/components/partials/common/Songs/Filter/ui";
import AdvancedFilterModal from "@/components/partials/common/Songs/AdvancedFilter/ui";
import { AllSongList } from "./Table";
import SongDetailView from "@/components/partials/modal/SongDetail";
import NoDataAlert from "@/components/partials/common/DashBoard/NoData";
import FetchErrorState from "@/components/partials/common/ErrorStates/FetchErrorState";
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
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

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
    <Stack minHeight="svh" gap="none" fullWidth padding="none">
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
        <div className="p-4">
          <NoDataAlert />
        </div>
      )}

      {showCompareLoading && (
        <Inline
          asChild
          align="center"
          justify="center"
          gap="md"
          paddingY="md"
          border="default"
        >
          <Text className="border-b" as="div" variant="supporting">
            <LoadingSpinner size="xs" />
            {t("table.loadingPrevVersion")}
          </Text>
        </Inline>
      )}

      {showCompareError && (
        <Inline
          borderSide="bottom"
          textSize="xs"
          textWeight="bold"
          foreground="danger"
          gap="md"
          align="center"
          justify="center"
          paddingY="md"
          border="default"
        >
          {t("common.error.fetchFailed")}
        </Inline>
      )}

      <main className="flex-1">
        {isLoading ? (
          <SongListSkeleton />
        ) : (
          <AllSongList
            songs={mergedVisible}
            compareVersion={params.compareVersion}
            onSongSelect={(s) => {
              setSelected(s);
              setIsDetailOpen(true);
            }}
          />
        )}
      </main>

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
    </Stack>
  );
};

export default AllSongsTable;

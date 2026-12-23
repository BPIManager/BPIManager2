"use client";

import { useMemo, useState } from "react";
import SongListSkeleton from "@/components/partials/common/Table/skeleton";
import SongList from "@/components/partials/common/Table/ui";
import CustomPagination from "@/components/partials/common/ListControls/Pagination/ui";
import SongFilterBar from "@/components/partials/common/Songs/Filter/ui";
import AdvancedFilterModal from "@/components/partials/common/Songs/AdvancedFilter/ui";
import SongDetailView from "@/components/partials/modal/SongDetail";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import { useTopRankers } from "@/hooks/topRankers/useTopRankers";
import { useSongFilter } from "@/hooks/table/useSongFilter";
import { ALL_DIFFICULTIES, ALL_LEVELS } from "@/constants/iidx/songLevels";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { SongWithScore } from "@/types/songs/score";
import EmptyState from "@/components/ui/complex/feedback/empty-state/empty-state";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

const TopRankersList = ({
  userId,
  version,
  areaId,
}: {
  userId: string;
  version: string;
  /** 表示するエリア（eagateのpref_id）。APIは全エリア分を返すため、ここで絞る */
  areaId: number;
}) => {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<SongWithScore | null>(null);
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);

  const {
    songs: allAreaSongs,
    error,
    isLoading,
  } = useTopRankers(userId, version);
  const songs = useMemo(
    () => allAreaSongs?.filter((s) => s.areaId === areaId),
    [allAreaSongs, areaId],
  );

  const {
    params,
    updateParams,
    page,
    setPage,
    pageSize,
    setPageSize,
    totalCount,
    visibleSongs,
    isFilterLoading,
    filterError,
  } = useSongFilter(songs, {
    levels: ALL_LEVELS,
    difficulties: ALL_DIFFICULTIES,
    sortKey: "level",
  });

  if (!isLoading && (error || !songs)) {
    return <FetchErrorState error={error} />;
  }

  return (
    <Flex w="full" direction="col" pad="none">
      <SongFilterBar
        params={params}
        onParamsChange={updateParams}
        totalCount={totalCount}
        onOpenAdvancedFilter={() => setIsAdvancedOpen(true)}
        disableVersionSelect
        currentVersion={version}
        levelItems={ALL_LEVELS}
        difficultyItems={ALL_DIFFICULTIES}
      />

      {!isLoading && songs && songs.length === 0 && (
        <EmptyState size="compact" title={t("topRankers.list.empty")} />
      )}

      <Box as="main" flex={1}>
        {isLoading || isFilterLoading ? (
          <SongListSkeleton />
        ) : filterError ? (
          <FetchErrorState error={filterError} />
        ) : (
          <SongList songs={visibleSongs} onSongSelect={setSelected} />
        )}
      </Box>

      <AdvancedFilterModal
        isOpen={isAdvancedOpen}
        onClose={() => setIsAdvancedOpen(false)}
        params={params}
        onParamsChange={updateParams}
      />

      {selected && (
        <SongDetailView
          song={selected}
          isOpen
          onClose={() => setSelected(null)}
          userId={userId}
          version={version}
          songDomain="allSongs"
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

export default TopRankersList;

"use client";

import { useMemo, useState } from "react";
import SongListSkeleton from "@/components/partials/common/Table/skeleton";
import SongList from "@/components/partials/common/Table/ui";
import CustomPagination from "@/components/partials/common/ListControls/Pagination/ui";
import SongFilterBar from "@/components/partials/common/Songs/Filter/ui";
import AdvancedFilterModal from "@/components/partials/common/Songs/AdvancedFilter/ui";
import SongDetailView from "@/components/partials/modal/SongDetail";
import FetchErrorState from "@/components/partials/common/ErrorStates/FetchErrorState";
import { useTopRankers } from "@/hooks/topRankers/useTopRankers";
import { useSongFilter } from "@/hooks/table/useSongFilter";
import { ALL_DIFFICULTIES, ALL_LEVELS } from "@/constants/iidx/songLevels";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { SongWithScore } from "@/types/songs/score";
import Text from "@/components/ui/complex/typography/text";
import { Stack } from "@/components/ui/complex/layout/layout";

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
  } = useSongFilter(songs, {
    levels: ALL_LEVELS,
    difficulties: ALL_DIFFICULTIES,
    sortKey: "level",
  });

  if (!isLoading && (error || !songs)) {
    return <FetchErrorState error={error} />;
  }

  return (
    <Stack gap="none" fullWidth padding="none">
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
        <Text padding="3xl" as="p" variant="muted" align="center">
          {t("topRankers.list.empty")}
        </Text>
      )}

      <main className="flex-1">
        {isLoading ? (
          <SongListSkeleton />
        ) : (
          <SongList songs={visibleSongs} onSongSelect={setSelected} />
        )}
      </main>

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
    </Stack>
  );
};

export default TopRankersList;

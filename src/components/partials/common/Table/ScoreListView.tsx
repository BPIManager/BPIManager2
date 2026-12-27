"use client";

import { useState, type ComponentProps } from "react";
import type { SongWithScore } from "@/types/songs/score";
import type { useSongFilter } from "@/hooks/table/useSongFilter";
import { useMergedCompareSongs } from "@/hooks/table/useMergedCompareSongs";
import SongFilterBar from "@/components/partials/common/Songs/Filter/ui";
import type { SongFilterPreset } from "@/components/partials/common/Songs/Filter/presets";
import AdvancedFilterModal from "@/components/partials/common/Songs/AdvancedFilter/ui";
import CustomPagination from "@/components/partials/common/ListControls/Pagination/ui";
import SongDetailView from "@/components/partials/modal/SongDetail";
import { NoDataAlert } from "@/components/partials/common/DashBoard/NoData";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import TileLoader from "@/components/ui/complex/media/tile-loader/tile-loader";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import SongListSkeleton from "./skeleton";
import SongList from "./ui";

type DetailProps = ComponentProps<typeof SongDetailView>;

interface ScoreListViewProps {
  songs: SongWithScore[] | undefined;
  isLoading: boolean;
  error: ComponentProps<typeof FetchErrorState>["error"];
  currentVersion: string;
  /** songs を絞り込んだ結果（useSongFilter の戻り値） */
  filter: ReturnType<typeof useSongFilter>;
  /** 比較バージョンのスコアの取得結果 */
  compare: {
    compareData: SongWithScore[] | undefined;
    compareError: unknown;
    isCompareLoading: boolean;
  };
  preset: SongFilterPreset;
  metric?: ComponentProps<typeof SongList>["metric"];
  /** モーダルの中に置く（画面の高さまで広げない） */
  embedded?: boolean;
  /** 1 ページの件数を選べるようにする */
  pageSizeSelectable?: boolean;
  /** 曲の詳細モーダルへ渡す、一覧ごとの設定 */
  detail: Pick<
    DetailProps,
    "userId" | "songDomain" | "onSaved" | "subjectUser" | "scoreOwnerId"
  >;
}

/** スコア一覧の画面。絞り込み・比較バージョンとの突き合わせ・ページング・曲の詳細までを受け持つ */
const ScoreListView = ({
  songs,
  isLoading,
  error,
  currentVersion,
  filter,
  compare,
  preset,
  metric,
  embedded = false,
  pageSizeSelectable,
  detail,
}: ScoreListViewProps) => {
  const { t } = useTranslation();
  const [selectedSong, setSelectedSong] = useState<SongWithScore | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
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
  } = filter;

  const { mergedVisible } = useMergedCompareSongs(
    songs,
    visibleSongs,
    compare.compareData,
    params.compareVersion,
  );

  if (!isLoading && (error || !songs)) {
    return <FetchErrorState error={error} />;
  }

  const showCompareLoading =
    compare.isCompareLoading &&
    params.compareVersion &&
    params.compareVersion !== "none";
  const showCompareError =
    !compare.isCompareLoading &&
    !!compare.compareError &&
    params.compareVersion &&
    params.compareVersion !== "none";

  return (
    <Flex
      w="full"
      flex={embedded ? 1 : undefined}
      minH={embedded ? undefined : "svh"}
      direction="col"
      pad="none"
    >
      <SongFilterBar
        preset={preset}
        params={params}
        onParamsChange={updateParams}
        totalCount={totalCount}
        onOpenAdvancedFilter={() => setIsAdvancedOpen(true)}
        currentVersion={currentVersion}
      />

      {!isLoading && songs?.length === 0 && (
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
          <TileLoader size="xs" />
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
            metric={metric}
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
          version={currentVersion}
          {...detail}
        />
      )}

      <CustomPagination
        count={totalCount}
        pageSize={pageSize}
        page={page}
        onPageChange={setPage}
        onPageSizeChange={pageSizeSelectable ? setPageSize : undefined}
      />
    </Flex>
  );
};

export default ScoreListView;

"use client";

import ToggleChip from "@/components/ui/complex/form/toggle-chip/toggle-chip";
import { useMemo, useState } from "react";
import { useUser } from "@/contexts/users/UserContext";
import { useSongFilter } from "@/hooks/table/useSongFilter";
import { PAGE_SIZE } from "@/constants/logic/pagination";
import { useRivalBothScores } from "@/hooks/social/useRivalAllScores";
import { SongWithRival, SongWithScore } from "@/types/songs/score";
import type { SongTendency } from "@/types/songs/tendency";
import { pickTendencySongs } from "@/utils/stats/elementTendency";
import { TENDENCY_LEVEL } from "@/constants/iidx/songElements";

import SongFilterBar from "@/components/partials/common/Songs/Filter/ui";
import SongListSkeleton from "@/components/partials/common/Table/skeleton";
import { NoDataAlert } from "@/components/partials/common/DashBoard/NoData";
import { LoginRequiredCard } from "@/components/partials/common/Auth/LoginRequired/ui";
import CustomPagination from "@/components/partials/common/ListControls/Pagination/ui";
import AdvancedFilterModal from "@/components/partials/common/Songs/AdvancedFilter/ui";
import SongDetailView from "@/components/partials/modal/SongDetail";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import RivalSongItem from "./ui";
import RivalAnalysis from "@/components/partials/common/Rivals/Analysis";
import { List, BarChart2 } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";

type SubTab = "list" | "analysis";

const TENDENCY_DEFAULT_FILTERS: Parameters<typeof useSongFilter>[1] = {
  sortKey: "tendencyStrength",
  sortOrder: "desc",
  levels: [TENDENCY_LEVEL],
  difficulties: ["HYPER", "ANOTHER", "LEGGENDARIA"],
};
const TENDENCY_LEVELS = [TENDENCY_LEVEL];
/** 予想スコアは自分の分しかないので、比較では予想に基づく並べ替えを出さない */
const TENDENCY_EXCLUDED_SORTS = ["tendencyGain", "tendencyPredictedBpi"];

const SubTabBar = ({
  subTab,
  onTabChange,
}: {
  subTab: SubTab;
  onTabChange: (tab: SubTab) => void;
}) => {
  const { t } = useTranslation();
  return (
    <Surface
      display="flex"
      variant="divided"
      padding="sm"
      align="center"
      gap={1}
    >
      {(["list", "analysis"] as SubTab[]).map((tab) => {
        const Icon = tab === "list" ? List : BarChart2;
        const label =
          tab === "list"
            ? t("rivals.table.songList")
            : t("rivals.table.analysis");
        return (
          <ToggleChip
            key={tab}
            appearance="tab"
            pressed={subTab === tab}
            onClick={() => onTabChange(tab)}
          >
            <Box asChild h={3.5} w={3.5}>
              <Icon />
            </Box>
            {label}
          </ToggleChip>
        );
      })}
    </Surface>
  );
};

const RivalSongsTable = ({
  myUserId,
  rivalUserId,
  version,
  rivalName,
  tendencies,
}: {
  myUserId: string | undefined;
  rivalUserId: string | undefined;
  version?: string;
  rivalName?: string;
  /** 指定すると含まれる曲だけを出し、各曲に要素の強さと自分の予想スコアを表示する（songId → 値） */
  tendencies?: Map<number, SongTendency>;
}) => {
  const { fbUser } = useUser();
  const { t } = useTranslation();
  const [selectedSong, setSelectedSong] = useState<SongWithScore | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
  const [subTab, setSubTab] = useState<SubTab>("list");

  const {
    songs: bothSongs,
    error,
    isLoading,
    currentVersion,
    refresh,
  } = useRivalBothScores(myUserId, rivalUserId, version);
  const songs = useMemo(
    () =>
      bothSongs && tendencies
        ? pickTendencySongs(bothSongs, tendencies)
        : bothSongs,
    [bothSongs, tendencies],
  );

  const {
    params,
    updateParams,
    page,
    setPage,
    visibleSongs,
    totalCount,
    isFilterLoading,
    filterError,
  } = useSongFilter(songs, tendencies ? TENDENCY_DEFAULT_FILTERS : undefined);

  if (!fbUser) return <LoginRequiredCard />;

  if (!isLoading && (error || !songs)) {
    return <FetchErrorState error={error} />;
  }

  if (subTab === "analysis") {
    return (
      <Flex mx="auto" w="full" minH="svh" direction="col">
        <SubTabBar subTab={subTab} onTabChange={setSubTab} />
        {isLoading ? (
          <Flex
            h={40}
            align="center"
            justify="center"
            textStyle="body"
            tone="muted"
          >
            {t("common.loading")}
          </Flex>
        ) : (
          <RivalAnalysis
            songs={songs as SongWithRival[] | undefined}
            rivalName={rivalName}
          />
        )}
      </Flex>
    );
  }

  return (
    <Flex mx="auto" w="full" minH="svh" direction="col">
      <SubTabBar subTab={subTab} onTabChange={setSubTab} />
      <SongFilterBar
        withRivals="full"
        params={params}
        onParamsChange={updateParams}
        totalCount={totalCount}
        onOpenAdvancedFilter={() => setIsAdvancedOpen(true)}
        withTendencySort={!!tendencies}
        excludeSortKeys={tendencies ? TENDENCY_EXCLUDED_SORTS : undefined}
        levelItems={tendencies ? TENDENCY_LEVELS : undefined}
        disableVersionSelect={!!tendencies}
      />

      {!isLoading && songs && songs.length === 0 && (
        <Box pad="lg">
          <NoDataAlert />
        </Box>
      )}

      <Box as="main" flex={1}>
        {isLoading || isFilterLoading ? (
          <SongListSkeleton />
        ) : filterError ? (
          <FetchErrorState error={filterError} />
        ) : (
          <Flex w="full" pad="sm" direction="col">
            {visibleSongs.map((song) => {
              const s = song as SongWithRival;
              return (
                <RivalSongItem
                  key={`${s.songId}-${s.difficulty}`}
                  song={s}
                  onClick={() => {
                    setSelectedSong(s);
                    setIsDetailOpen(true);
                  }}
                />
              );
            })}
          </Flex>
        )}
      </Box>

      <AdvancedFilterModal
        isOpen={isAdvancedOpen}
        onClose={() => setIsAdvancedOpen(false)}
        params={params}
        onParamsChange={updateParams}
      />

      {isDetailOpen && selectedSong && (
        <SongDetailView
          song={selectedSong}
          isOpen={isDetailOpen}
          onClose={() => setIsDetailOpen(false)}
          userId={myUserId}
          version={currentVersion}
          songDomain="bpi"
          onSaved={() => refresh()}
          subjectUser={
            rivalUserId
              ? { userId: rivalUserId, userName: rivalName ?? "" }
              : undefined
          }
        />
      )}

      <CustomPagination
        count={totalCount}
        pageSize={PAGE_SIZE}
        page={page}
        onPageChange={setPage}
      />
    </Flex>
  );
};

export default RivalSongsTable;

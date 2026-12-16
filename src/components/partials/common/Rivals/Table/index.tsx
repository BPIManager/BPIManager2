"use client";

import { useState } from "react";
import { useUser } from "@/contexts/users/UserContext";
import { useSongFilter } from "@/hooks/table/useSongFilter";
import { PAGE_SIZE } from "@/constants/logic/pagination";
import { useRivalBothScores } from "@/hooks/social/useRivalAllScores";
import { SongWithRival, SongWithScore } from "@/types/songs/score";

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
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";

type SubTab = "list" | "analysis";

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
          <Flex
            as="button"
            key={tab}
            onClick={() => onTabChange(tab)}
            align="center"
            gap={1.5}
            rounded="lg"
            padX="md"
            padY="sm"
            textStyle="bodyStrong"
            tone={subTab === tab ? "primary" : "muted"}
            transition="colors"
            bg={subTab === tab ? "bpim-primary/15" : undefined}
            _hover={{
              bg: subTab === tab ? undefined : "bpim-overlay/50",
              color: subTab === tab ? undefined : "bpim-text",
            }}
          >
            <Box asChild h={3.5} w={3.5}>
              <Icon />
            </Box>
            {label}
          </Flex>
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
}: {
  myUserId: string | undefined;
  rivalUserId: string | undefined;
  version?: string;
  rivalName?: string;
}) => {
  const { fbUser } = useUser();
  const { t } = useTranslation();
  const [selectedSong, setSelectedSong] = useState<SongWithScore | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
  const [subTab, setSubTab] = useState<SubTab>("list");

  const { songs, error, isLoading, currentVersion, refresh } =
    useRivalBothScores(myUserId, rivalUserId, version);

  const { params, updateParams, page, setPage, visibleSongs, totalCount } =
    useSongFilter(songs);

  if (!fbUser) return <LoginRequiredCard />;

  if (!isLoading && (error || !songs)) {
    return <FetchErrorState error={error} />;
  }

  if (subTab === "analysis") {
    return (
      <Swatch
        display="flex"
        paint="track"
        shape="square"
        mx="auto"
        w="full"
        minH="svh"
        direction="col"
      >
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
      </Swatch>
    );
  }

  return (
    <Swatch
      display="flex"
      paint="track"
      shape="square"
      mx="auto"
      w="full"
      minH="svh"
      direction="col"
    >
      <SubTabBar subTab={subTab} onTabChange={setSubTab} />
      <SongFilterBar
        withRivals="full"
        params={params}
        onParamsChange={updateParams}
        totalCount={totalCount}
        onOpenAdvancedFilter={() => setIsAdvancedOpen(true)}
      />

      {!isLoading && songs && songs.length === 0 && (
        <Box pad="lg">
          <NoDataAlert />
        </Box>
      )}

      <Box as="main" flex={1}>
        {isLoading ? (
          <SongListSkeleton />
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
    </Swatch>
  );
};

export default RivalSongsTable;

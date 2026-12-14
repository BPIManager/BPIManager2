"use client";

import { useState } from "react";
import { useUser } from "@/contexts/users/UserContext";
import { useSongFilter } from "@/hooks/table/useSongFilter";
import { PAGE_SIZE } from "@/constants/logic/pagination";
import { useRivalBothScores } from "@/hooks/social/useRivalAllScores";
import { SongWithRival, SongWithScore } from "@/types/songs/score";

import SongFilterBar from "@/components/partials/common/Songs/Filter/ui";
import SongListSkeleton from "@/components/partials/common/Table/skeleton";
import NoDataAlert from "@/components/partials/common/DashBoard/NoData";
import { LoginRequiredCard } from "@/components/partials/common/Auth/LoginRequired/ui";
import CustomPagination from "@/components/partials/common/ListControls/Pagination/ui";
import AdvancedFilterModal from "@/components/partials/common/Songs/AdvancedFilter/ui";
import SongDetailView from "@/components/partials/modal/SongDetail";
import FetchErrorState from "@/components/partials/common/ErrorStates/FetchErrorState";
import RivalSongItem from "./ui";
import RivalAnalysis from "@/components/partials/common/Rivals/Analysis";
import { List, BarChart2 } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import { cn } from "@/lib/utils";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";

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
    <Inline
      borderSide="bottom"
      gap="xs"
      align="center"
      border="default"
      paddingX="lg"
      paddingY="md"
    >
      {(["list", "analysis"] as SubTab[]).map((tab) => {
        const Icon = tab === "list" ? List : BarChart2;
        const label =
          tab === "list"
            ? t("rivals.table.songList")
            : t("rivals.table.analysis");
        return (
          <Button
            variant="unstyled"
            key={tab}
            onClick={() => onTabChange(tab)}
            className={cn("", subTab === tab ? "bg-bpim-primary/15" : "")}
            display={"flex"}
            align={"center"}
            gap={"sm"}
            radius={"lg"}
            paddingX={"lg"}
            paddingY={"sm"}
            textSize={"xs"}
            textWeight={"bold"}
            transition={"colors"}
            foreground={
              !(subTab === tab)
                ? "muted"
                : subTab === tab
                  ? "primary"
                  : undefined
            }
            hoverBackground={!(subTab === tab) ? "overlay-muted" : undefined}
            hoverForeground={!(subTab === tab) ? "text" : undefined}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </Button>
        );
      })}
    </Inline>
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
      <Stack minHeight="svh" background="theme" gap="none" centered fullWidth>
        <SubTabBar subTab={subTab} onTabChange={setSubTab} />
        {isLoading ? (
          <Inline asChild align="center" justify="center">
            <Text className="h-40" as="div" variant="supporting">
              {t("common.loading")}
            </Text>
          </Inline>
        ) : (
          <RivalAnalysis
            songs={songs as SongWithRival[] | undefined}
            rivalName={rivalName}
          />
        )}
      </Stack>
    );
  }

  return (
    <Stack minHeight="svh" background="theme" gap="none" centered fullWidth>
      <SubTabBar subTab={subTab} onTabChange={setSubTab} />
      <SongFilterBar
        withRivals="full"
        params={params}
        onParamsChange={updateParams}
        totalCount={totalCount}
        onOpenAdvancedFilter={() => setIsAdvancedOpen(true)}
      />

      {!isLoading && songs && songs.length === 0 && (
        <div className="p-4">
          <NoDataAlert />
        </div>
      )}

      <main className="flex-1">
        {isLoading ? (
          <SongListSkeleton />
        ) : (
          <Stack gap="none" fullWidth padding="md">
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
          </Stack>
        )}
      </main>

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
    </Stack>
  );
};

export default RivalSongsTable;

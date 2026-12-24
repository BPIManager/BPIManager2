"use client";

import { useState } from "react";
import { useSongFilter } from "@/hooks/table/useSongFilter";
import { PAGE_SIZE } from "@/constants/logic/pagination";
import { SongWithRival, SongWithScore } from "@/types/songs/score";

import SongFilterBar from "@/components/partials/common/Songs/Filter/ui";
import SongListSkeleton from "@/components/partials/common/Table/skeleton";
import { NoDataAlert } from "@/components/partials/common/DashBoard/NoData";
import { LoginRequiredCard } from "@/components/partials/common/Auth/LoginRequired/ui";
import CustomPagination from "@/components/partials/common/ListControls/Pagination/ui";
import AdvancedFilterModal from "@/components/partials/common/Songs/AdvancedFilter/ui";
import SongDetailView from "@/components/partials/modal/SongDetail";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import RivalSongItem from "@/components/partials/common/Rivals/Table/ui";
import RivalAnalysis from "@/components/partials/common/Rivals/Analysis";
import { useUser } from "@/contexts/users/UserContext";
import { buildComparisonCsv } from "@/utils/analytics/comparisonCsv";
import { downloadTextFile } from "@/utils/common/downloadTextFile";
import { List, BarChart2, Download, X } from "lucide-react";
import { getVersionNameFromNumber } from "@/constants/iidx/versionTitles";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import SegmentedControl from "@/components/ui/complex/navigation/segmented-control/segmented-control";
import { Button } from "@/components/ui/button";

type SubTab = "list" | "analysis";

const SubTabBar = ({
  subTab,
  onTabChange,
  tabs,
  onDownloadCsv,
}: {
  subTab: SubTab;
  onTabChange: (tab: SubTab) => void;
  /** 表示するタブ（複数ターゲット時は分析タブを出さない） */
  tabs: SubTab[];
  /** 指定時のみ右端にCSV出力ボタンを出す（一覧タブでの表示中の絞り込み・並び順をそのまま出力する） */
  onDownloadCsv?: () => void;
}) => {
  const { t } = useTranslation();
  return (
    <Flex align="center" justify="between" gap={2}>
      {tabs.length > 1 && (
        <SegmentedControl
          label={t("page.analytics.title")}
          value={subTab}
          onChange={onTabChange}
          options={tabs.map((tab) => ({
            value: tab,
            label: t(
              tab === "list"
                ? "analyticsTable.songList"
                : "analyticsTable.analysis",
            ),
            icon: tab === "list" ? List : BarChart2,
          }))}
        />
      )}
      {onDownloadCsv && (
        <Box asChild ml="auto">
          <Button variant="ghost" size="sm" onClick={onDownloadCsv}>
            <Download />
            {t("analyticsTable.downloadCsv")}
          </Button>
        </Box>
      )}
    </Flex>
  );
};

interface AnalyticsComparisonTableProps {
  songs: SongWithRival[] | undefined;
  isLoading: boolean;
  error: Error | undefined;
  rivalLabel?: string;
  /** 複数ターゲット比較時の各ターゲット名。2件以上のとき比較列が RIVAL1, RIVAL2... に増える */
  labels?: string[];
  version?: string;
  /** モーダル上でのEXスコア手動保存が成功した際に呼ばれる */
  onScoreSaved?: () => void;
  /** 先頭の比較対象が自己歴代のとき true。「自己歴代を出したバージョン」で絞り込むセレクトを出す */
  withBestVersionFilter?: boolean;
}

/** 選択曲の各比較対象（単一ターゲット時は rival）をモーダル用の比較対象に変換する */
const toCompareTargets = (
  song: SongWithRival,
  labels: string[] | undefined,
  rivalLabel: string | undefined,
) =>
  (song.targets ?? [{ rival: song.rival }]).map((tg, i) => ({
    label: labels?.[i] ?? rivalLabel ?? "RIVAL",
    exScore: tg.rival?.exScore ?? null,
    userId: tg.rival?.userId ?? undefined,
  }));

const AnalyticsComparisonTable = ({
  songs,
  isLoading,
  error,
  rivalLabel,
  labels,
  version,
  onScoreSaved,
  withBestVersionFilter = false,
}: AnalyticsComparisonTableProps) => {
  const { t: translate, tFormat } = useTranslation();
  const { fbUser } = useUser();
  const [selectedSong, setSelectedSong] = useState<SongWithScore | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
  const [subTab, setSubTab] = useState<SubTab>("list");
  const isMulti = (labels?.length ?? 0) > 1;
  const tabs: SubTab[] = isMulti ? ["list"] : ["list", "analysis"];
  const activeTab: SubTab = isMulti ? "list" : subTab;

  const {
    params,
    updateParams,
    page,
    setPage,
    displaySongs,
    visibleSongs,
    totalCount,
    isFilterLoading,
    filterError,
  } = useSongFilter(songs, { isMyPlayed: true, isRivalPlayed: true });

  const handleDownloadCsv = () => {
    const today = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    downloadTextFile(
      `bpim2_compare_${version ?? "latest"}_${today}.csv`,
      buildComparisonCsv(displaySongs as SongWithRival[], labels ?? []),
    );
  };

  if (!fbUser) return <LoginRequiredCard />;

  if (!isLoading && error) {
    return <FetchErrorState error={error} />;
  }

  if (activeTab === "analysis") {
    return (
      <Flex w="full" direction="col" gap={3}>
        <SubTabBar subTab={activeTab} onTabChange={setSubTab} tabs={tabs} />
        {isLoading ? (
          <Flex
            h={40}
            align="center"
            justify="center"
            textStyle="body"
            tone="muted"
          >
            {translate("common.loading")}
          </Flex>
        ) : (
          <RivalAnalysis
            songs={songs as SongWithRival[] | undefined}
            rivalName={rivalLabel}
          />
        )}
      </Flex>
    );
  }

  return (
    <Flex w="full" direction="col" gap={3}>
      <SubTabBar
        subTab={activeTab}
        onTabChange={setSubTab}
        tabs={tabs}
        onDownloadCsv={
          !isLoading && totalCount > 0 ? handleDownloadCsv : undefined
        }
      />

      <SongFilterBar
        preset={withBestVersionFilter ? "rivalsBestVersion" : "rivals"}
        rivalLabels={labels}
        params={params}
        onParamsChange={updateParams}
        totalCount={totalCount}
        onOpenAdvancedFilter={() => setIsAdvancedOpen(true)}
      />

      {withBestVersionFilter && params.bestVersion && (
        <Surface display="flex" variant="ghost" align="center" gap={2}>
          <Surface
            as="span"
            variant="accent"
            padding="sm"
            shape="pill"
            textStyle="bodyStrong"
            tone="primary"
          >
            {tFormat("analyticsTable.bestVersionFilter", {
              version: getVersionNameFromNumber(params.bestVersion),
            })}
          </Surface>
          <Surface
            display="flex"
            variant="ghost"
            interactive
            shape="pill"
            hoverTone="default"
            as="button"
            type="button"
            onClick={() => updateParams({ bestVersion: undefined })}
            aria-label={translate("common.cancel")}
            h={5}
            w={5}
            align="center"
            justify="center"
            tone="muted"
          >
            <Box as={X} h={3} w={3} />
          </Surface>
        </Surface>
      )}

      {!isLoading && songs && songs.length === 0 && <NoDataAlert />}

      <Box as="main" flex={1}>
        {isLoading || isFilterLoading ? (
          <SongListSkeleton />
        ) : filterError ? (
          <FetchErrorState error={filterError} />
        ) : (
          <Flex w="full" direction="col" gap={2}>
            {visibleSongs.map((song) => {
              const s = song as SongWithRival;
              return (
                <RivalSongItem
                  key={`${s.songId}-${s.difficulty}`}
                  song={s}
                  labels={labels}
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
          userId={fbUser?.uid}
          version={version}
          songDomain="bpi"
          onSaved={onScoreSaved}
          compareTargets={toCompareTargets(
            selectedSong as SongWithRival,
            labels,
            rivalLabel,
          )}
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

export default AnalyticsComparisonTable;

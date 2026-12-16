"use client";

import { useState, type CSSProperties } from "react";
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
import RivalSongItem, {
  rivalRowMinWidth,
} from "@/components/partials/common/Rivals/Table/ui";
import RivalAnalysis from "@/components/partials/common/Rivals/Analysis";
import { useUser } from "@/contexts/users/UserContext";
import { buildComparisonCsv } from "@/utils/analytics/comparisonCsv";
import { downloadTextFile } from "@/utils/common/downloadTextFile";
import { List, BarChart2, Download, X } from "lucide-react";
import { getVersionNameFromNumber } from "@/constants/iidx/versionTitles";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Surface from "@/components/ui/complex/layout/surface/surface";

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
    <Flex
      align="center"
      gap={1}
      borderB
      borderColor="bpim-border"
      px={3}
      py={2}
    >
      {tabs.map((tab) => {
        const Icon = tab === "list" ? List : BarChart2;
        const label =
          tab === "list"
            ? t("analyticsTable.songList")
            : t("analyticsTable.analysis");
        return (
          <Flex
            as="button"
            key={tab}
            onClick={() => onTabChange(tab)}
            align="center"
            gap={1.5}
            rounded="lg"
            px={3}
            py={1.5}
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
      {onDownloadCsv && (
        <Flex
          as="button"
          onClick={onDownloadCsv}
          ml="auto"
          align="center"
          gap={1.5}
          rounded="lg"
          px={3}
          py={1.5}
          textStyle="bodyStrong"
          tone="muted"
          transition="colors"
          _hover={{ bg: "bpim-overlay/50", color: "bpim-text" }}
        >
          <Box as={Download} h={3.5} w={3.5} />
          {t("analyticsTable.downloadCsv")}
        </Flex>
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
      <Swatch
        display="flex"
        paint="track"
        shape="square"
        mx="auto"
        w="full"
        minH="svh"
        direction="col"
      >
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
      <SubTabBar
        subTab={activeTab}
        onTabChange={setSubTab}
        tabs={tabs}
        onDownloadCsv={
          !isLoading && totalCount > 0 ? handleDownloadCsv : undefined
        }
      />

      <SongFilterBar
        withRivals={"full"}
        rivalLabels={labels}
        withBestVersionFilter={withBestVersionFilter}
        params={params}
        onParamsChange={updateParams}
        totalCount={totalCount}
        onOpenAdvancedFilter={() => setIsAdvancedOpen(true)}
      />

      {withBestVersionFilter && params.bestVersion && (
        <Flex
          align="center"
          gap={2}
          borderB
          borderColor="bpim-border"
          px={3}
          py={2}
        >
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
          <Flex
            as="button"
            type="button"
            onClick={() => updateParams({ bestVersion: undefined })}
            aria-label={translate("common.cancel")}
            h={5}
            w={5}
            align="center"
            justify="center"
            rounded="full"
            tone="muted"
            transition="colors"
            _hover={{ bg: "bpim-overlay", color: "bpim-text" }}
          >
            <Box as={X} h={3} w={3} />
          </Flex>
        </Flex>
      )}

      {!isLoading && songs && songs.length === 0 && (
        <Box p={4}>
          <NoDataAlert />
        </Box>
      )}

      <Box as="main" flex={1}>
        {isLoading ? (
          <SongListSkeleton />
        ) : (
          <Box overflowX={isMulti ? "auto" : undefined}>
            <Flex
              w="full"
              p={2}
              direction="col"
              minW={{
                base: isMulti ? "(--rival-min-sm)" : undefined,
                lg: isMulti ? "(--rival-min-lg)" : undefined,
              }}
              style={
                isMulti
                  ? ({
                      "--rival-min-sm": `${rivalRowMinWidth(labels!.length).mobile}px`,
                      "--rival-min-lg": `${rivalRowMinWidth(labels!.length).desktop}px`,
                    } as CSSProperties)
                  : undefined
              }
            >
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
          </Box>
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
    </Swatch>
  );
};

export default AnalyticsComparisonTable;

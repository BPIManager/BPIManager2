"use client";

import { useState, type CSSProperties } from "react";
import { useSongFilter } from "@/hooks/table/useSongFilter";
import { PAGE_SIZE } from "@/constants/logic/pagination";
import { SongWithRival, SongWithScore } from "@/types/songs/score";

import SongFilterBar from "@/components/partials/common/Songs/Filter/ui";
import SongListSkeleton from "@/components/partials/common/Table/skeleton";
import NoDataAlert from "@/components/partials/common/DashBoard/NoData";
import { LoginRequiredCard } from "@/components/partials/common/Auth/LoginRequired/ui";
import CustomPagination from "@/components/partials/common/ListControls/Pagination/ui";
import AdvancedFilterModal from "@/components/partials/common/Songs/AdvancedFilter/ui";
import SongDetailView from "@/components/partials/modal/SongDetail";
import FetchErrorState from "@/components/partials/common/ErrorStates/FetchErrorState";
import RivalSongItem, {
  rivalRowMinWidth,
} from "@/components/partials/common/Rivals/Table/ui";
import RivalAnalysis from "@/components/partials/common/Rivals/Analysis";
import { useUser } from "@/contexts/users/UserContext";
import { buildComparisonCsv } from "@/utils/analytics/comparisonCsv";
import { downloadTextFile } from "@/utils/common/downloadTextFile";
import { List, BarChart2, Download, X } from "lucide-react";
import { getVersionNameFromNumber } from "@/constants/iidx/versionTitles";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";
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
    <Inline
      borderSide="bottom"
      gap="xs"
      align="center"
      border="default"
      paddingX="lg"
      paddingY="md"
    >
      {tabs.map((tab) => {
        const Icon = tab === "list" ? List : BarChart2;
        const label =
          tab === "list"
            ? t("analyticsTable.songList")
            : t("analyticsTable.analysis");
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
      {onDownloadCsv && (
        <Button
          variant="unstyled"
          onClick={onDownloadCsv}
          textSize="xs"
          foreground="muted"
          transition="colors"
          hoverBackground="overlay-muted"
          hoverForeground="text"
          marginLeft="auto"
          display="flex"
          align="center"
          gap="sm"
          paddingX="lg"
          paddingY="sm"
          weight="bold"
        >
          <Download className="h-3.5 w-3.5" />
          {t("analyticsTable.downloadCsv")}
        </Button>
      )}
    </Inline>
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
      <Stack minHeight="svh" background="theme" gap="none" centered fullWidth>
        <SubTabBar subTab={activeTab} onTabChange={setSubTab} tabs={tabs} />
        {isLoading ? (
          <Inline asChild align="center" justify="center">
            <Text className="h-40" as="div" variant="supporting">
              {translate("common.loading")}
            </Text>
          </Inline>
        ) : (
          <RivalAnalysis
            songs={songs as SongWithRival[] | undefined}
            rivalName={rivalLabel}
          />
        )}
      </Stack>
    );
  }

  return (
    <Stack minHeight="svh" background="theme" gap="none" centered fullWidth>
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
        <Inline
          borderSide="bottom"
          gap="md"
          align="center"
          border="default"
          paddingX="lg"
          paddingY="md"
        >
          <Text
            paddingX="lg"
            paddingY="xs"
            className="rounded-full border border-bpim-primary/40 bg-bpim-primary/10"
            variant="inherit"
            size="xs"
            weight="bold"
            color="primary"
          >
            {tFormat("analyticsTable.bestVersionFilter", {
              version: getVersionNameFromNumber(params.bestVersion),
            })}
          </Text>
          <Button
            variant="unstyled"
            type="button"
            onClick={() => updateParams({ bestVersion: undefined })}
            aria-label={translate("common.cancel")}
            foreground="muted"
            transition="colors"
            hoverBackground="overlay-base"
            hoverForeground="text"
            display="flex"
            height="5"
            width="5"
            align="center"
            justify="center"
          >
            <X className="h-3 w-3" />
          </Button>
        </Inline>
      )}

      {!isLoading && songs && songs.length === 0 && (
        <div className="p-4">
          <NoDataAlert />
        </div>
      )}

      <main className="flex-1">
        {isLoading ? (
          <SongListSkeleton />
        ) : (
          <div className={cn(isMulti && "overflow-x-auto")}>
            <div
              className={cn(
                "w-full p-2 flex flex-col",
                isMulti && "min-w-(--rival-min-sm) lg:min-w-(--rival-min-lg)",
              )}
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
            </div>
          </div>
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
    </Stack>
  );
};

export default AnalyticsComparisonTable;

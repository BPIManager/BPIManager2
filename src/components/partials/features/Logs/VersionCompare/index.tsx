import { useMemo } from "react";
import { useRouter } from "next/router";
import { useVersionSummary } from "@/hooks/batches/useVersionSummary";
import BatchSongsTable from "@/components/partials/common/Logs/LogTable";
import { NoDataAlert } from "@/components/partials/common/DashBoard/NoData";
import LogsDetailContentSkeleton from "@/components/partials/common/Logs/LogsDetail/skeleton";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import { getVersionNameFromNumber } from "@/constants/iidx/versionTitles";
import { BpiCalculator } from "@/lib/bpi";
import type {
  IBpiBasicSongData,
  IBpiScoreObservation,
} from "@/types/songs/bpi";
import BatchTotalBpiCard from "@/components/partials/common/Logs/TotalBPI/ui";
import SongDistributions from "@/components/partials/common/Logs/SongDistributions";
import LogRank from "@/components/partials/common/Logs/LogRanking";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import {
  AppTabsList,
  AppTabsTrigger,
} from "@/components/ui/complex/navigation/tabs/tabs";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

interface Props {
  userId: string | undefined;
  version: string | undefined;
  isPublicPage?: boolean;
}

const VersionCompareContent = ({ userId, version }: Props) => {
  const router = useRouter();
  const { data, isLoading, isError } = useVersionSummary(userId, version);

  const activeTab =
    router.query.levels || router.query.difficulties ? "songs" : "summary";

  const handleTabChange = (nextTab: string) => {
    const nextQuery = { ...router.query };
    if (nextTab === "songs") {
      nextQuery.levels = "11,12";
      nextQuery.difficulties = "ANOTHER,LEGGENDARIA,HYPER";
      nextQuery.page = "1";
    } else {
      const filterKeys = [
        "levels",
        "difficulties",
        "search",
        "page",
        "sortKey",
        "sortOrder",
        "bpmMin",
        "bpmMax",
        "isSofran",
        "since",
        "until",
        "versions",
        "clearStates",
      ];
      filterKeys.forEach((key) => delete nextQuery[key]);
    }
    router.push({ query: nextQuery }, undefined, { shallow: true });
  };

  const songsWithCurrent = useMemo(
    () => (data?.songs ?? []).filter((s) => s.current !== null),
    [data],
  );

  const { currentTotalBpi, prevTotalBpi } = useMemo(() => {
    const master: (IBpiBasicSongData & { songId: number })[] =
      songsWithCurrent.map((s) => ({
        songId: s.songId,
        notes: s.notes,
        kaidenAvg: s.kaidenAvg ?? null,
        wrScore: s.wrScore ?? null,
        coef: s.coef,
        mu: s.mu,
        sigma: s.sigma,
        residualVar: s.residualVar,
      }));
    const currentObservations: IBpiScoreObservation[] = songsWithCurrent.map(
      (s) => ({
        songId: s.songId,
        notes: s.notes,
        exScore: s.current!.exScore,
      }),
    );
    const prevSongs = songsWithCurrent.filter((s) => s.previous !== null);
    const prevObservations: IBpiScoreObservation[] = prevSongs.map((s) => ({
      songId: s.songId,
      notes: s.notes,
      exScore: s.previous!.exScore,
    }));
    return {
      currentTotalBpi:
        currentObservations.length > 0
          ? BpiCalculator.calculateTotalBPI(currentObservations, master)
          : -15,
      prevTotalBpi:
        prevObservations.length > 0
          ? BpiCalculator.calculateTotalBPI(prevObservations, master)
          : -15,
    };
  }, [songsWithCurrent]);

  if (isLoading) return <LogsDetailContentSkeleton />;
  if (isError) return <FetchErrorState error={isError} />;

  if (!data || data.compareVersion === null) {
    return (
      <Flex direction="col" align="center" gap={4} padY="3xl">
        <NoDataAlert />
        <Text as="p" textStyle="lead" tone="muted" textAlign="center">
          比較可能な前作データが見つかりませんでした
        </Text>
      </Flex>
    );
  }

  const fakePagination = {
    prev: { totalBpi: prevTotalBpi },
    current: { totalBpi: currentTotalBpi },
  };

  return (
    <Flex direction="col" gap={6} w="full">
      <Text as="p" textStyle="heading" tone="default">
        {getVersionNameFromNumber(data.currentVersion)}{" "}
        <Text tone="muted">vs</Text>{" "}
        {data.compareVersionLabel ??
          getVersionNameFromNumber(data.compareVersion)}
      </Text>

      <Box asChild w="full">
        <Tabs value={activeTab} onValueChange={handleTabChange}>
          <Box asChild maxW="md">
            <AppTabsList visual="minimal" cols={2}>
              <AppTabsTrigger visual="minimal" value="summary">
                サマリー
              </AppTabsTrigger>
              <AppTabsTrigger visual="minimal" value="songs">
                楽曲一覧 ({songsWithCurrent.length})
              </AppTabsTrigger>
            </AppTabsList>
          </Box>

          <Box asChild padY="xl">
            <TabsContent value="summary">
              <Flex direction="col" gap={4}>
                <BatchTotalBpiCard pagination={fakePagination} />
                <SongDistributions songs={songsWithCurrent} />
                <LogRank details={songsWithCurrent} type="top" />
                <LogRank details={songsWithCurrent} type="growth" />
              </Flex>
            </TabsContent>
          </Box>

          <TabsContent value="songs">
            <BatchSongsTable songs={songsWithCurrent} />
          </TabsContent>
        </Tabs>
      </Box>
    </Flex>
  );
};

export default VersionCompareContent;

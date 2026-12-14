import { useMemo } from "react";
import { useTranslation } from "@/hooks/common/useTranslation";
import { useRouter } from "next/router";
import { useVersionSummary } from "@/hooks/batches/useVersionSummary";
import BatchSongsTable from "@/components/partials/common/Logs/LogTable";
import NoDataAlert from "@/components/partials/common/DashBoard/NoData";
import LogsDetailContentSkeleton from "@/components/partials/common/Logs/LogsDetail/skeleton";
import FetchErrorState from "@/components/partials/common/ErrorStates/FetchErrorState";
import {
  getBpiDistribution,
  getRankDistribution,
} from "@/utils/logs/getDistribution";
import DistributionChart from "@/components/partials/common/DashBoard/DistributionChart/ui";
import { RANK_COLORS } from "@/constants/theme/djRankColor";
import { getBpiColor } from "@/constants/theme/bpiColor";
import { useBpiStep } from "@/hooks/common/useBpiStep";
import { ArrowRightLeft } from "lucide-react";
import { getVersionNameFromNumber } from "@/constants/iidx/versionTitles";
import { BpiCalculator } from "@/lib/bpi";
import type {
  IBpiBasicSongData,
  IBpiScoreObservation,
} from "@/types/songs/bpi";
import BatchTotalBpiCard from "@/components/partials/common/Logs/TotalBPI/ui";
import LogRank from "@/components/partials/common/Logs/LogRanking";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { AppTabsGroup } from "@/components/ui/complex/tabs";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline, Grid } from "@/components/ui/complex/layout/layout";

interface Props {
  userId: string | undefined;
  version: string | undefined;
  isPublicPage?: boolean;
}

const VersionCompareContent = ({ userId, version }: Props) => {
  const router = useRouter();
  const { t, tFormat } = useTranslation();
  const { data, isLoading, isError } = useVersionSummary(userId, version);
  const { bpiStep, handleStepFiner, handleStepCoarser } = useBpiStep(5);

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

  const bpiData = useMemo(
    () => getBpiDistribution(songsWithCurrent, bpiStep),
    [songsWithCurrent, bpiStep],
  );
  const rankData = useMemo(
    () => getRankDistribution(songsWithCurrent),
    [songsWithCurrent],
  );

  if (isLoading) return <LogsDetailContentSkeleton />;
  if (isError) return <FetchErrorState error={isError} />;

  if (!data || data.compareVersion === null) {
    return (
      <Stack gap="xl" align="center" paddingY="6xl">
        <NoDataAlert />
        <Text as="p" variant="muted" align="center">
          比較可能な前作データが見つかりませんでした
        </Text>
      </Stack>
    );
  }

  const fakePagination = {
    prev: { totalBpi: prevTotalBpi },
    current: { totalBpi: currentTotalBpi },
  };

  return (
    <Stack gap="3xl" fullWidth>
      <Inline
        background="background-soft-60"
        gap="lg"
        align="center"
        radius="card"
        border="default"
        padding="xl"
      >
        <ArrowRightLeft className="h-5 w-5 text-bpim-primary shrink-0" />
        <div>
          <Text
            variant="inherit"
            as="p"
            size="xs"
            weight="bold"
            color="muted"
            tracking="wider"
            transform="uppercase"
          >
            バージョン比較
          </Text>
          <Text as="p" variant="strong">
            {getVersionNameFromNumber(data.currentVersion)}{" "}
            <Text variant="inherit" weight="normal" color="muted">
              vs
            </Text>{" "}
            {data.compareVersionLabel ??
              getVersionNameFromNumber(data.compareVersion)}
          </Text>
        </div>
      </Inline>

      <Tabs
        value={activeTab}
        onValueChange={handleTabChange}
        className="w-full"
      >
        <AppTabsGroup
          aria-label={t("logs.versionCompareBtn")}
          visual="minimal"
          listClassName="max-w-md"
          tabs={[
            { value: "summary", label: t("logs.detail.tab.summary") },
            { value: "songs", label: tFormat("logs.detail.tab.songs", { count: songsWithCurrent.length }) },
          ]}
        />

        <TabsContent
          value="summary"
          className="mt-0 py-6 focus-visible:outline-none"
        >
          <BatchTotalBpiCard pagination={fakePagination} />
          <Grid gap="xl" columns={1} lgColumns={2} marginTop="xl">
            <DistributionChart
              title="BPI分布（現バージョン）"
              myData={bpiData}
              isLoading={false}
              getColor={getBpiColor}
              stepControl={{
                step: bpiStep,
                onStepFiner: handleStepFiner,
                onStepCoarser: handleStepCoarser,
                canStepFiner: true,
                canStepCoarser: true,
              }}
            />
            <DistributionChart
              title="ランク分布（現バージョン）"
              myData={rankData}
              isLoading={false}
              getColor={(l) => RANK_COLORS[l]}
            />
          </Grid>
          <LogRank details={songsWithCurrent} type="top" />
          <LogRank details={songsWithCurrent} type="growth" />
        </TabsContent>

        <TabsContent
          value="songs"
          className="mt-4 p-0 focus-visible:outline-none"
        >
          <BatchSongsTable songs={songsWithCurrent} />
        </TabsContent>
      </Tabs>
    </Stack>
  );
};

export default VersionCompareContent;

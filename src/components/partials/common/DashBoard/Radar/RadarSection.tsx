import { useRadar } from "@/hooks/stats/useRadar";
import { useStatsFilter } from "@/contexts/stats/FilterContext";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import RadarSkeleton from "./skeleton";
import RadarSectionChart from "./index";
import { RadarCategory } from "@/types/stats/radar";
import { useMemo } from "react";
import { getBpiColorStyle } from "@/constants/theme/bpiColor";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { getVersionNameFromNumber } from "@/constants/iidx/versionTitles";
import { useTranslation } from "@/hooks/common/useTranslation";
import { useRouter } from "next/router";
import {
  radarCategoryListQuery,
  scoreListTarget,
  type ScoreListLink,
} from "@/utils/dashboard/scoreListLink";
import { clickableProps } from "@/utils/common/clickableProps";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import RivalLegend from "@/components/ui/complex/user/rival-legend/rival-legend";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

interface RadarSectionProps {
  userId?: string;
  rivalUserId?: string;
  rivalName?: string;
  /** 自分のダッシュボードのみ true。カテゴリのツールチップに「対象曲一覧を表示」を出す */
  showListAction?: boolean;
  /** 一覧の遷移先。未指定は自分の一覧 */
  listLink?: ScoreListLink;
}

const RadarSection = ({
  userId,
  rivalUserId,
  rivalName,
  showListAction = false,
  listLink,
}: RadarSectionProps) => {
  const router = useRouter();
  const { version, levels, diffs, compareVersion } = useStatsFilter();

  const isCompareMode = !rivalUserId && !!compareVersion;
  const effectiveRivalUserId =
    rivalUserId ?? (isCompareMode ? userId : undefined);
  const effectiveRivalVersion = rivalUserId ? version : compareVersion;
  const { t } = useTranslation();
  const effectiveRivalName = rivalUserId
    ? (rivalName ?? t("dashboard.rival"))
    : getVersionNameFromNumber(compareVersion);

  const { radar, isLoading, isError } = useRadar(
    userId,
    levels,
    diffs,
    version,
  );
  const {
    radar: rivalRadar,
    isLoading: rivalLoading,
    isError: rivalError,
  } = useRadar(effectiveRivalUserId, levels, diffs, effectiveRivalVersion);

  const isRivalMode = !!effectiveRivalUserId;

  const goToList = (category: RadarCategory) =>
    router.push(
      scoreListTarget(listLink, version, {
        ...radarCategoryListQuery(category),
        levels: levels.join(","),
        difficulties: diffs.join(","),
        page: "1",
      }),
    );

  const sortedData = useMemo(() => {
    if (!radar) return [];
    return (Object.keys(radar) as RadarCategory[]).sort((a, b) => {
      return radar[b].totalBpi - radar[a].totalBpi;
    });
  }, [radar]);

  if (isLoading || (isRivalMode && rivalLoading)) return <RadarSkeleton />;
  if (isError || (isRivalMode && rivalError)) {
    return (
      <DashCard>
        <FetchErrorState error={isError || rivalError} />
      </DashCard>
    );
  }
  if (!radar) return null;

  const rivalDataFlat = rivalRadar
    ? Object.fromEntries(
        Object.entries(rivalRadar).map(([k, v]) => [k, v.totalBpi]),
      )
    : undefined;

  return (
    <DashCard>
      <Box asChild mb={4}>
        <CardHeader
          title={t("dashboard.radar.title")}
          actions={
            isRivalMode && (
              <RivalLegend
                myName={t("dashboard.radar.me")}
                rivalName={effectiveRivalName}
              />
            )
          }
        />
      </Box>

      <Grid cols={{ base: 1, md: 2 }} gap={8} align="center">
        <RadarSectionChart data={radar} rivalData={rivalDataFlat} />

        <Flex direction="col" gap={2}>
          {sortedData.map((key) => {
            const bpi = radar[key].totalBpi;
            const rivalBpi = rivalRadar ? rivalRadar[key]?.totalBpi : undefined;
            const style = getBpiColorStyle(bpi);

            return (
              <Flex
                key={key}
                {...(showListAction ? clickableProps(() => goToList(key)) : {})}
                title={
                  showListAction
                    ? t("dashboard.distribution.showList")
                    : undefined
                }
                align="center"
                justify="between"
                p={2.5}
                rounded="md"
                bg="bpim-surface-2/60"
                border
                borderColor="bpim-border"
                transition="all"
                duration={200}
                cursor={showListAction ? "pointer" : undefined}
                _hover={{
                  bg: showListAction ? "bpim-overlay" : undefined,
                  translateX: showListAction ? 1 : undefined,
                  borderColor: showListAction ? "bpim-border" : undefined,
                }}
              >
                <Text fontSize="xs" fontWeight="bold" color="bpim-text">
                  {key}
                </Text>

                <Flex align="center" gap={2}>
                  {isRivalMode && rivalBpi !== undefined && (
                    <Flex
                      inline
                      minW={16}
                      align="center"
                      justify="center"
                      rounded="sm"
                      border
                      borderColor="orange-500/50"
                      bg="orange-500/10"
                      px={2}
                      py={0.5}
                      fontFamily="mono"
                      fontSize="sm"
                      fontWeight="bold"
                      color="bpim-warning"
                    >
                      {rivalBpi.toFixed(2)}
                    </Flex>
                  )}
                  <Flex
                    inline
                    minW={16}
                    align="center"
                    justify="center"
                    rounded="sm"
                    border
                    px={2}
                    py={0.5}
                    fontFamily="mono"
                    fontSize="sm"
                    fontWeight="bold"
                    color="bpim-text"
                    style={{
                      borderColor: style.bg,
                      backgroundColor: `${style.bg}15`,
                    }}
                  >
                    {bpi.toFixed(2)}
                  </Flex>
                </Flex>
              </Flex>
            );
          })}
        </Flex>
      </Grid>
    </DashCard>
  );
};

export default RadarSection;

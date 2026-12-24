import { useRadar } from "@/hooks/stats/useRadar";
import { useStatsFilter } from "@/contexts/stats/FilterContext";
import { useHeldData } from "@/hooks/common/useHeldData";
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
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import RollingNumber from "@/components/ui/complex/data/rolling-number/rolling-number";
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

  const {
    radar: latestRadar,
    isLoading,
    isError,
  } = useRadar(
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

  const { data: radar, isStale } = useHeldData(latestRadar, isLoading, userId);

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

  if ((isLoading && !isStale) || (isRivalMode && rivalLoading)) return <RadarSkeleton />;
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
    <DashCard gap={4} stale={isStale}>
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

      <Grid cols={{ base: 1, md: 2 }} gap={{ base: 4, md: 8 }} align="center">
        <RadarSectionChart data={radar} rivalData={rivalDataFlat} />

        <Grid cols={{ base: isRivalMode ? 1 : 2, md: 1 }} gap={2}>
          {sortedData.map((key) => {
            const bpi = radar[key].totalBpi;
            const rivalBpi = rivalRadar ? rivalRadar[key]?.totalBpi : undefined;
            const style = getBpiColorStyle(bpi);

            return (
              <Surface
                key={key}
                {...(showListAction ? clickableProps(() => goToList(key)) : {})}
                title={
                  showListAction
                    ? t("dashboard.distribution.showList")
                    : undefined
                }
                align="center"
                justify="between"
                variant="inset"
                padding="sm"
                interactive={showListAction}
                display="flex"
              >
                <Flex align="center" gap={2} minW={0}>
                  <Swatch
                    paint="data"
                    shape="bar"
                    h={4}
                    w={1}
                    shrink={0}
                    style={{ backgroundColor: style.bg }}
                  />
                  <Text textStyle="label" tone="muted" truncate>
                    {key}
                  </Text>
                </Flex>

                <Flex align="baseline" gap={4} textStyle="heading" numeric>
                  {isRivalMode && rivalBpi !== undefined && (
                    <Text tone="warning">{rivalBpi.toFixed(2)}</Text>
                  )}
                  <Text tone="default">
                    <RollingNumber value={bpi.toFixed(2)} />
                  </Text>
                </Flex>
              </Surface>
            );
          })}
        </Grid>
      </Grid>
    </DashCard>
  );
};

export default RadarSection;

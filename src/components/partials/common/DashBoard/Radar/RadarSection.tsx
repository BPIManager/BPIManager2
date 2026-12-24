import { useRadar } from "@/hooks/stats/useRadar";
import { useStatsFilter } from "@/contexts/stats/FilterContext";
import { useHeldData } from "@/hooks/common/useHeldData";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import RadarSkeleton from "./skeleton";
import RadarSectionChart from "./index";
import { RadarCategory } from "@/types/stats/radar";
import { useMemo } from "react";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { getVersionNameFromNumber } from "@/constants/iidx/versionTitles";
import { useTranslation } from "@/hooks/common/useTranslation";
import ScoreListSheet from "@/components/partials/common/DashBoard/ScoreListSheet";
import { useScoreListSheet } from "@/hooks/dashboard/useScoreListSheet";
import {
  radarCategoryListQuery,
  type ScoreListLink,
} from "@/utils/dashboard/scoreListLink";
import { clickableProps } from "@/utils/common/clickableProps";
import CardLead from "@/components/ui/complex/layout/card-lead/card-lead";
import RivalLegend from "@/components/ui/complex/user/rival-legend/rival-legend";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Surface from "@/components/ui/complex/layout/surface/surface";
import SegmentGauge from "@/components/ui/complex/data/segment-gauge/segment-gauge";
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
  const { openList, sheetProps } = useScoreListSheet();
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
  } = useRadar(userId, levels, diffs, version);
  const {
    radar: rivalRadar,
    isLoading: rivalLoading,
    isError: rivalError,
  } = useRadar(effectiveRivalUserId, levels, diffs, effectiveRivalVersion);

  const { data: radar, isStale } = useHeldData(latestRadar, isLoading, userId);

  const isRivalMode = !!effectiveRivalUserId;

  const goToList = (category: RadarCategory) =>
    openList(category, radarCategoryListQuery(category));

  const sortedData = useMemo(() => {
    if (!radar) return [];
    return (Object.keys(radar) as RadarCategory[]).sort((a, b) => {
      return radar[b].totalBpi - radar[a].totalBpi;
    });
  }, [radar]);

  if ((isLoading && !isStale) || (isRivalMode && rivalLoading))
    return <RadarSkeleton />;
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

  const top = sortedData[0];
  const bottom = sortedData[sortedData.length - 1];

  return (
    <DashCard hue="radar" gap={3} stale={isStale}>
      <CardLead
        title={t("dashboard.radar.title")}
        figure={
          top && bottom
            ? {
                value: radar[top].totalBpi.toFixed(2),
                label: top,
                sub: t("dashboard.figure.highest"),
                aside: [
                  {
                    label: `${t("dashboard.figure.lowest")} ${bottom}`,
                    value: radar[bottom].totalBpi.toFixed(2),
                  },
                ],
              }
            : undefined
        }
      />

      {isRivalMode && (
        <Flex justify="end">
          <RivalLegend
            myName={t("dashboard.radar.me")}
            rivalName={effectiveRivalName}
          />
        </Flex>
      )}

      <Grid cols={{ base: 1, md: 2 }} gap={{ base: 4, md: 8 }} align="center">
        <RadarSectionChart data={radar} rivalData={rivalDataFlat} />

        <Grid cols={{ base: isRivalMode ? 1 : 2, md: 1 }} gap={2}>
          {sortedData.map((key) => {
            const bpi = radar[key].totalBpi;
            const rivalBpi = rivalRadar ? rivalRadar[key]?.totalBpi : undefined;
            return (
              <Surface
                key={key}
                {...(showListAction ? clickableProps(() => goToList(key)) : {})}
                title={
                  showListAction
                    ? t("dashboard.distribution.showList")
                    : undefined
                }
                direction="col"
                gap={1}
                variant="ghost"
                padding="xs"
                interactive={showListAction}
                display="flex"
              >
                <Flex align="baseline" justify="between" gap={2}>
                  <Text textStyle="label" tone="muted" truncate>
                    {key}
                  </Text>
                  <Flex align="baseline" gap={3} textStyle="title" numeric>
                    {isRivalMode && rivalBpi !== undefined && (
                      <Text tone="warning">{rivalBpi.toFixed(2)}</Text>
                    )}
                    <Text tone="default">
                      <RollingNumber value={bpi.toFixed(2)} />
                    </Text>
                  </Flex>
                </Flex>
                <Text display="block" tone="primary">
                  <SegmentGauge size="sm" value={bpi / 100} />
                </Text>
              </Surface>
            );
          })}
        </Grid>
      </Grid>
      <ScoreListSheet
        {...sheetProps}
        userId={userId}
        rivalUserId={rivalUserId}
        rivalName={rivalName}
        listLink={listLink}
      />
    </DashCard>
  );
};

export default RadarSection;

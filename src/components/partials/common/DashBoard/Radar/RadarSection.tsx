import { useRadar } from "@/hooks/stats/useRadar";
import { useStatsFilter } from "@/contexts/stats/FilterContext";
import FetchErrorState from "@/components/partials/common/ErrorStates/FetchErrorState";
import RadarSkeleton from "./skeleton";
import RadarSectionChart from "@/components/ui/complex/chart/bpi-radar";
import { RadarCategory } from "@/types/stats/radar";
import { useMemo } from "react";
import { getBpiColorStyle } from "@/constants/theme/bpiColor";
import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import { cn } from "@/lib/utils";
import { getVersionNameFromNumber } from "@/constants/iidx/versionTitles";
import { useTranslation } from "@/hooks/common/useTranslation";
import { useRouter } from "next/router";
import {
  radarCategoryListQuery,
  scoreListTarget,
  type ScoreListLink,
} from "@/utils/dashboard/scoreListLink";
import { clickableProps } from "@/utils/common/clickableProps";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Grid, Stack } from "@/components/ui/complex/layout/layout";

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
      <DashboardCard>
        <FetchErrorState error={isError || rivalError} />
      </DashboardCard>
    );
  }
  if (!radar) return null;

  const rivalDataFlat = rivalRadar
    ? Object.fromEntries(
        Object.entries(rivalRadar).map(([k, v]) => [k, v.totalBpi]),
      )
    : undefined;

  return (
    <DashboardCard>
      <Inline gap="none" align="center" justify="between" marginBottom="xl">
        <Text as="h3" variant="section-eyebrow">
          {t("dashboard.radar.title")}
        </Text>
        {isRivalMode && (
          <Inline gap="xl" align="center">
            <Inline gap="sm" align="center">
              <div className="h-2.5 w-2.5 rounded-full bg-bpim-primary" />
              <Text variant="inherit" size="xs" weight="bold" color="primary">
                {t("dashboard.radar.me")}
              </Text>
            </Inline>
            <Inline gap="sm" align="center">
              <div className="h-2.5 w-2.5 rounded-full bg-orange-400" />
              <Text variant="inherit" size="xs" weight="bold" color="warning">
                {effectiveRivalName}
              </Text>
            </Inline>
          </Inline>
        )}
      </Inline>

      <Grid gap="4xl" align="center" columns={1} mdColumns={2}>
        <RadarSectionChart data={radar} rivalData={rivalDataFlat} />

        <Stack gap="md">
          {sortedData.map((key) => {
            const bpi = radar[key].totalBpi;
            const rivalBpi = rivalRadar ? rivalRadar[key]?.totalBpi : undefined;
            const style = getBpiColorStyle(bpi);

            return (
              <div
                key={key}
                {...(showListAction ? clickableProps(() => goToList(key)) : {})}
                title={
                  showListAction
                    ? t("dashboard.distribution.showList")
                    : undefined
                }
                className={cn(
                  "flex items-center justify-between p-2.5 rounded-md",
                  "bg-bpim-surface-2/60 border border-bpim-border transition-all duration-200",
                  showListAction &&
                    "cursor-pointer hover:bg-bpim-overlay hover:translate-x-1 hover:border-bpim-border",
                )}
              >
                <Text variant="strong-small">{key}</Text>

                <Inline gap="md" align="center">
                  {isRivalMode && rivalBpi !== undefined && (
                    <Inline asChild inline align="center" justify="center">
                      <div className="min-w-16 rounded-sm border border-orange-500/50 bg-orange-500/10 px-2 py-0.5 font-mono text-sm font-bold text-bpim-warning">
                        {rivalBpi.toFixed(2)}
                      </div>
                    </Inline>
                  )}
                  <Inline
                    asChild
                    inline
                    align="center"
                    justify="center"
                    radius="sm"
                    border="default"
                    paddingX="md"
                    paddingY="micro"
                  >
                    <Text
                      minWidth="16"
                      style={{
                        borderColor: style.bg,
                        backgroundColor: `${style.bg}15`,
                      }}
                      as="div"
                      variant="strong"
                      family="mono"
                    >
                      {bpi.toFixed(2)}
                    </Text>
                  </Inline>
                </Inline>
              </div>
            );
          })}
        </Stack>
      </Grid>
    </DashboardCard>
  );
};

export default RadarSection;

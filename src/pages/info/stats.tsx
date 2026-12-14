import { Clock } from "lucide-react";
import DashboardLayout from "@/components/partials/shell/DashboardLayout";
import { PageContainer } from "@/components/partials/common/PageChrome/Header";
import { BarChart2 as PageHeadingIcon } from "lucide-react";
import PageHeading from "@/components/ui/complex/page/page-heading";
import { Meta } from "@/components/partials/common/PageChrome/Head";
import {
  SummaryCard,
  SkeletonCard,
  RegistrationTrendChart,
  ArenaRankComparison,
  VersionScoreChart,
  TotalBpiHistogramChart,
  TotalBpiVersionStatsTable,
  HourlyChart,
  WeekdayChart,
  SongPopulationTable,
  AreaDistributionTable,
} from "@/components/partials/features/Info";
import { useSiteStats } from "@/hooks/siteStats/useSiteStats";
import { useTranslation } from "@/hooks/common/useTranslation";
import FetchErrorState from "@/components/partials/common/ErrorStates/FetchErrorState";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Grid, Inline } from "@/components/ui/complex/layout/layout";

function UpdateNotice({ generatedAt }: { generatedAt?: string }) {
  const { t } = useTranslation();
  const formatted = generatedAt
    ? new Date(generatedAt).toLocaleString("ja-JP", {
        timeZone: "Asia/Tokyo",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  return (
    <Inline
      asChild
      align="center"
      gap="md"
      radius="lg"
      border="default"
      surface="base"
      paddingX="lg"
      paddingY="md"
    >
      <Text as="div" variant="supporting">
        <Clock size={12} className="shrink-0" />
        <span>
          {t("page.stats.updateNote")}
          {formatted && <>{formatted}</>}
        </span>
      </Text>
    </Inline>
  );
}

export default function SiteStatsPage() {
  const { data, isLoading, error } = useSiteStats();
  const { t } = useTranslation();

  return (
    <DashboardLayout>
      <Meta
        title={t("page.stats.title")}
        description={t("page.stats.metaDesc")}
      />
      <PageHeading
        icon={PageHeadingIcon}
        title={t("page.stats.title")}
        description={t("page.stats.desc")}
      />
      <PageContainer>
        {error ? (
          <FetchErrorState error={error} />
        ) : isLoading || !data ? (
          <Stack gap="xl">
            <Grid gap="xl" columns={1} smColumns={3}>
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </Grid>
            <SkeletonCard className="h-80" />
            <SkeletonCard className="h-80" />
            <Grid gap="xl" columns={1} lgColumns={2}>
              <SkeletonCard className="h-80" />
              <SkeletonCard className="h-80" />
            </Grid>
          </Stack>
        ) : (
          <Stack gap="3xl">
            <UpdateNotice generatedAt={data.generatedAt} />

            <Grid gap="xl" columns={1} smColumns={3}>
              <SummaryCard
                label={t("page.stats.registeredUsers")}
                total={data.summary.totalUsers}
                today={data.summary.newUsersToday}
                color="success"
              />
              <SummaryCard
                label={t("page.stats.csvImports")}
                total={data.summary.totalLogs}
                today={data.summary.newLogsToday}
                color="primary"
              />
              <SummaryCard
                label={t("page.stats.registeredScores")}
                total={data.summary.totalAllScores}
                today={data.summary.newAllScoresToday}
                color="warning"
              />
            </Grid>

            <RegistrationTrendChart data={data.dailyRegistrations} />
            <ArenaRankComparison selfReported={data.arenaRankDistribution} />
            <VersionScoreChart data={data.versionScoreDistribution} />
            <TotalBpiHistogramChart data={data.totalBpiHistogram} />
            <TotalBpiVersionStatsTable data={data.totalBpiVersionStats} />

            <Grid gap="xl" columns={1} lgColumns={2}>
              <HourlyChart data={data.hourlyDistribution} />
              <WeekdayChart data={data.weekdayDistribution} />
            </Grid>

            <Grid gap="xl" columns={1} lgColumns={2}>
              <SongPopulationTable
                order="top"
                title={t("page.stats.topPlayed")}
              />
              <SongPopulationTable
                order="bottom"
                title={t("page.stats.leastPlayed")}
              />
            </Grid>

            <AreaDistributionTable data={data.areaDistribution} />
          </Stack>
        )}
      </PageContainer>
    </DashboardLayout>
  );
}

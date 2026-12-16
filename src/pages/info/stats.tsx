import { Clock } from "lucide-react";
import DashboardLayout from "@/components/partials/shell/DashboardLayout";
import {
  PageContainer,
  PageHeader,
} from "@/components/ui/complex/layout/page-header/page-header";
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
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";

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
    <Flex
      align="center"
      gap={2}
      rounded="lg"
      border
      borderColor="bpim-border"
      bg="bpim-surface"
      px={3}
      py={2}
      fontSize="xs"
      color="bpim-muted"
    >
      <Box asChild shrink={0}>
        <Clock size={12} />
      </Box>
      <span>
        {t("page.stats.updateNote")}
        {formatted && <>{formatted}</>}
      </span>
    </Flex>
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
      <PageHeader
        title={t("page.stats.title")}
        description={t("page.stats.desc")}
      />
      <PageContainer>
        {error ? (
          <FetchErrorState error={error} />
        ) : isLoading || !data ? (
          <Flex direction="col" gap={4}>
            <Grid cols={{ base: 1, sm: 3 }} gap={4}>
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </Grid>
            <Box asChild h={80}>
              <SkeletonCard />
            </Box>
            <Box asChild h={80}>
              <SkeletonCard />
            </Box>
            <Grid cols={{ base: 1, lg: 2 }} gap={4}>
              <Box asChild h={80}>
                <SkeletonCard />
              </Box>
              <Box asChild h={80}>
                <SkeletonCard />
              </Box>
            </Grid>
          </Flex>
        ) : (
          <Flex direction="col" gap={6}>
            <UpdateNotice generatedAt={data.generatedAt} />

            <Grid cols={{ base: 1, sm: 3 }} gap={4}>
              <SummaryCard
                label={t("page.stats.registeredUsers")}
                total={data.summary.totalUsers}
                today={data.summary.newUsersToday}
                color="text-bpim-success"
              />
              <SummaryCard
                label={t("page.stats.csvImports")}
                total={data.summary.totalLogs}
                today={data.summary.newLogsToday}
                color="text-bpim-primary"
              />
              <SummaryCard
                label={t("page.stats.registeredScores")}
                total={data.summary.totalAllScores}
                today={data.summary.newAllScoresToday}
                color="text-bpim-warning"
              />
            </Grid>

            <RegistrationTrendChart data={data.dailyRegistrations} />
            <ArenaRankComparison selfReported={data.arenaRankDistribution} />
            <VersionScoreChart data={data.versionScoreDistribution} />
            <TotalBpiHistogramChart data={data.totalBpiHistogram} />
            <TotalBpiVersionStatsTable data={data.totalBpiVersionStats} />

            <Grid cols={{ base: 1, lg: 2 }} gap={4}>
              <HourlyChart data={data.hourlyDistribution} />
              <WeekdayChart data={data.weekdayDistribution} />
            </Grid>

            <Grid cols={{ base: 1, lg: 2 }} gap={4}>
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
          </Flex>
        )}
      </PageContainer>
    </DashboardLayout>
  );
}

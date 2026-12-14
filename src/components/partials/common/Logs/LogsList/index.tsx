import { useState, useMemo } from "react";
import { useBatchesList } from "@/hooks/batches/useBatchesList";
import type { UpdateLog } from "@/types/logs/batches";
import LogsCard from "../LogsCard/ui";
import { LogsGroupSkeleton } from "../LogsCard/skeleton";
import NoDataAlert from "@/components/partials/common/DashBoard/NoData";
import FetchErrorState from "@/components/partials/common/ErrorStates/FetchErrorState";
import CustomPagination from "@/components/partials/common/ListControls/Pagination/ui";
import Link from "next/link";
import dayjs from "@/lib/dayjs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import StatValue from "@/components/ui/complex/value/stat-value";
import ScoreDelta from "@/components/ui/complex/value/score-delta";
import { ArrowRightLeft } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { TranslationKey } from "@/lib/i18n/translations";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

interface Props {
  userId: string | undefined;
  version: string;
  groupedBy: string;
  granularity: string;
}

interface GroupedLog {
  key: string;
  label: string;
  representativeDate: string;
  logs: UpdateLog[];
  totalUpdates: number;
  totalBpiDelta: number;
}

const PAGE_SIZE = 10;

function getGroupKey(date: Date, granularity: string): string {
  const d = dayjs(date).tz();
  if (granularity === "week") return d.startOf("isoWeek").format("YYYY-MM-DD");
  if (granularity === "month") return d.format("YYYY-MM");
  return d.format("YYYY-MM-DD");
}

function getGroupLabel(
  key: string,
  granularity: string,
  t: (k: TranslationKey) => string,
): string {
  if (granularity === "week") {
    const start = dayjs.tz(key);
    return `${start.format(t("format.fullDate"))}${t("format.weekRangeSep")}${start.endOf("isoWeek").format(t("format.monthDay"))}`;
  }
  if (granularity === "month") {
    return dayjs.tz(`${key}-01`).format(t("format.monthYear"));
  }
  return key;
}

function getSummaryPath(
  userId: string,
  version: string,
  granularity: string,
  representativeDate: string,
): string {
  if (granularity === "week")
    return `/users/${userId}/logs/${version}/summary/week/${representativeDate}`;
  if (granularity === "month")
    return `/users/${userId}/logs/${version}/summary/month/${representativeDate}`;
  return `/users/${userId}/logs/${version}/summary/${representativeDate}`;
}

const LogsList = ({ userId, version, groupedBy, granularity }: Props) => {
  const [page, setPage] = useState(1);
  const { t, tFormat, locale } = useTranslation();
  const { logs, isLoading, isError } = useBatchesList(
    userId,
    version,
    groupedBy,
  );

  const groupedLogs = useMemo(() => {
    if (!logs) return [];

    const groups: Record<string, GroupedLog> = {};

    logs.forEach((log) => {
      const key = getGroupKey(new Date(log.createdAt), granularity);

      if (!groups[key]) {
        groups[key] = {
          key,
          label: getGroupLabel(key, granularity, t),
          representativeDate: dayjs(log.createdAt).tz().format("YYYY-MM-DD"),
          logs: [],
          totalUpdates: 0,
          totalBpiDelta: 0,
        };
      }

      groups[key].logs.push(log);
      groups[key].totalUpdates += log.songCount || 0;
      groups[key].totalBpiDelta += log.diff || 0;
    });

    return Object.values(groups);
  }, [logs, granularity, t]);

  const displayGroups = useMemo(() => {
    const startIndex = (page - 1) * PAGE_SIZE;
    return groupedLogs.slice(startIndex, startIndex + PAGE_SIZE);
  }, [groupedLogs, page]);

  if (isError) return <FetchErrorState error={isError} />;

  if (granularity === "version") {
    return (
      <Stack gap="xl" align="center" justify="center" paddingY="6xl">
        <div className="rounded-xl border border-bpim-border bg-bpim-bg/40 p-6 text-center max-w-md w-full">
          <ArrowRightLeft className="mx-auto mb-3 h-8 w-8 text-bpim-primary" />
          <Text as="p" variant="muted" marginBottom="xl">
            {t("logs.versionCompareDesc")}
          </Text>
          <Button asChild variant="default" fullWidth>
            <Link href={`/users/${userId}/logs/${version}/summary/version`}>
              {t("logs.versionCompareBtn")}
            </Link>
          </Button>
        </div>
      </Stack>
    );
  }

  if (!isLoading && logs?.length === 0) {
    return <NoDataAlert />;
  }

  return (
    <div className="relative min-h-[50vh] pb-24">
      <Stack position="relative" gap="5xl" padding="xl">
        <div
          className="absolute left-10 top-10 bottom-24 w-0.5 bg-bpim-surface-2 hidden md:block"
          aria-hidden="true"
        />

        {isLoading
          ? [...new Array(3)].map((_, i) => <LogsGroupSkeleton key={i} />)
          : displayGroups.map((group) => {
              const href = {
                pathname: getSummaryPath(userId ?? "", version, granularity, group.representativeDate),
                query: { groupedBy },
              };
              const isDay = granularity === "day";
              const metrics = (
                <Inline gap="xl" wrap align="stretch">
                  <StatValue
                    label={t("logs.totalUpdates")}
                    value={group.totalUpdates.toLocaleString(locale)}
                    unit={t("filter.songUnit").trim()}
                  />
                  <StatValue
                    label={t("logs.totalBpiDelta")}
                    value={<ScoreDelta value={group.totalBpiDelta} unit="bpi" className="text-xl" />}
                  />
                </Inline>
              );

              return (
                <div key={group.key} className="relative">
                  <Inline
                    position="relative"
                    zIndex="10"
                    gap="xl"
                    align="center"
                    marginBottom="xl"
                  >
                    <div
                      className="hidden md:block h-3 w-3 shrink-0 rounded-full border-2 border-bpim-bg bg-bpim-primary ml-5.25"
                      aria-hidden="true"
                    />
                    <Text
                      variant="inherit"
                      as="h2"
                      size="xl"
                      weight="bold"
                      color="text"
                      tracking="tight"
                    >
                      {group.label}
                    </Text>
                    <Badge
                      variant="secondary"
                      className="px-2 py-0 text-xs"
                    >
                      {tFormat("logs.group.count", { count: group.logs.length })}
                    </Badge>
                  </Inline>

                  <Stack mdMarginLeft="6xl" gap="lg">
                    {isDay ? (
                      <DashboardCard>
                        <Inline gap="xl" wrap align="center" justify="between">
                          {metrics}
                          <Button asChild variant="outline" size="sm">
                            <Link href={href}>{t("logs.viewDetail")}</Link>
                          </Button>
                        </Inline>
                      </DashboardCard>
                    ) : (
                      <Link href={href} className="group block rounded-2xl focus-visible:outline-2 focus-visible:outline-bpim-primary">
                        <DashboardCard className="transition-colors group-hover:bg-bpim-overlay/30">
                          {metrics}
                        </DashboardCard>
                      </Link>
                    )}
                    {isDay && group.logs.map((log) => <LogsCard key={log.batchId} log={log} />)}
                  </Stack>
                </div>
              );
            })}
      </Stack>

      {!isLoading && groupedLogs.length > PAGE_SIZE && (
        <Text as="div" variant="inherit" marginTop="4xl">
          <CustomPagination
            count={groupedLogs.length}
            pageSize={PAGE_SIZE}
            page={page}
            onPageChange={setPage}
          />
        </Text>
      )}
    </div>
  );
};

export default LogsList;

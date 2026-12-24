import { useMemo, useState } from "react";
import Link from "next/link";
import dayjs from "@/lib/dayjs";
import { useBatchesList } from "@/hooks/batches/useBatchesList";
import { useTranslation } from "@/hooks/common/useTranslation";
import { NoDataAlert } from "@/components/partials/common/DashBoard/NoData";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import CustomPagination from "@/components/partials/common/ListControls/Pagination/ui";
import { Button } from "@/components/ui/button";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import CardLead from "@/components/ui/complex/layout/card-lead/card-lead";
import { getVersionNameFromNumber } from "@/constants/iidx/versionTitles";
import { segmentUnit } from "@/utils/chart/segmentUnit";
import {
  groupLogs,
  sectionTotals,
  type LogGranularity,
} from "@/utils/logs/groupLogs";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import LogsRow, { formatDelta } from "../LogsCard/row";
import { LogsListSkeleton } from "../LogsCard/skeleton";

interface Props {
  userId: string | undefined;
  version: string;
  groupedBy: string;
  granularity: string;
}

/** 1 ページの行数 */
const PAGE_SIZE = 20;

const SUMMARY_PATH: Record<LogGranularity, string> = {
  day: "",
  week: "week/",
  month: "month/",
};

const PERIOD_LABEL = {
  day: "logs.list.days",
  week: "logs.list.weeks",
  month: "logs.list.months",
} as const;

const toGranularity = (value: string): LogGranularity =>
  value === "week" || value === "month" ? value : "day";

const LogsList = ({
  userId,
  version,
  groupedBy,
  granularity: rawGranularity,
}: Props) => {
  const [page, setPage] = useState(1);
  const { t, tFormat } = useTranslation();
  const { logs, isLoading, isError } = useBatchesList(
    userId,
    version,
    groupedBy,
  );
  const granularity = toGranularity(rawGranularity);

  const groups = useMemo(
    () => groupLogs(logs, granularity),
    [logs, granularity],
  );
  const totals = useMemo(() => sectionTotals(groups), [groups]);

  // 粒度やバージョンを切り替えてページ数が減っても、空のページを出さない
  const lastPage = Math.max(1, Math.ceil(groups.length / PAGE_SIZE));
  const currentPage = Math.min(page, lastPage);
  const sections = useMemo(() => {
    const visible = groups.slice(
      (currentPage - 1) * PAGE_SIZE,
      currentPage * PAGE_SIZE,
    );
    return [...new Set(visible.map((g) => g.section))].map((key) => ({
      key,
      groups: visible.filter((g) => g.section === key),
    }));
  }, [groups, currentPage]);

  if (isError) return <FetchErrorState error={isError} />;

  const basePath = `/users/${userId}/logs/${version}`;

  if (rawGranularity === "version") {
    return (
      <DashCard hue="version" gap={4}>
        <CardHeader
          title={t("logs.granularity.version")}
          description={t("logs.versionCompareDesc")}
        />
        <Box asChild w={{ base: "full", sm: "fit" }}>
          <Button asChild>
            <Link href={`${basePath}/summary/version`}>
              {t("logs.versionCompareBtn")}
            </Link>
          </Button>
        </Box>
      </DashCard>
    );
  }

  if (isLoading) return <LogsListSkeleton />;
  if (groups.length === 0) return <NoDataAlert />;

  const maxSongs = Math.max(...groups.map((g) => g.songCount), 1);
  const perSegment = segmentUnit(maxSongs);
  const songCount = groups.reduce((n, g) => n + g.songCount, 0);
  const bpiDelta = groups.reduce((n, g) => n + g.bpiDelta, 0);

  const sectionTitle = (key: string) =>
    granularity === "month"
      ? tFormat("logs.list.year", { year: key })
      : dayjs.tz(`${key}-01`).format(t("format.monthYear"));

  return (
    <Flex direction="col" gap={4} padB="4xl">
      <DashCard hue="activity">
        <CardLead
          title={tFormat("logs.list.title", {
            version: getVersionNameFromNumber(version),
          })}
          description={tFormat("dashboard.distribution.perSegment", {
            count: perSegment,
          })}
          figure={{
            value: String(songCount),
            unit: t("dashboard.songUnit"),
            label: t("logs.list.total"),
            sub: tFormat(PERIOD_LABEL[granularity], { count: groups.length }),
            aside: [
              {
                label: t("logs.list.bpiDelta"),
                value: formatDelta(bpiDelta),
              },
            ],
          }}
        />
      </DashCard>

      {sections.map((section) => {
        const total = totals.get(section.key)!;
        return (
          <Box asChild key={section.key} overflow="hidden">
            <DashCard as="section" hue="activity" padding="none">
              <Box padX="lg" padY="md">
                <CardHeader
                  as="h2"
                  title={sectionTitle(section.key)}
                  actions={
                    <Flex align="baseline" gap={3} numeric>
                      <Text textStyle="bodyStrong" tone="muted">
                        {tFormat("dashboard.figure.songs", {
                          count: total.songCount,
                        })}
                      </Text>
                      <Text textStyle="heading" tone="default">
                        {formatDelta(total.bpiDelta)}
                      </Text>
                    </Flex>
                  }
                />
              </Box>
              {section.groups.map((group) => {
                const batchHref = (batchId: string) => ({
                  pathname: `${basePath}/${batchId}`,
                  query: { groupedBy },
                });
                const byBatch =
                  granularity === "day" && groupedBy === "createdAt";
                const single = byBatch && group.logs.length === 1;
                return (
                  <LogsRow
                    key={group.key}
                    group={group}
                    granularity={granularity}
                    maxSongs={maxSongs}
                    perSegment={perSegment}
                    href={
                      single
                        ? batchHref(group.logs[0].batchId)
                        : {
                            pathname: `${basePath}/summary/${SUMMARY_PATH[granularity]}${group.representativeDate}`,
                            query: { groupedBy },
                          }
                    }
                    batchHref={byBatch && !single ? batchHref : undefined}
                  />
                );
              })}
            </DashCard>
          </Box>
        );
      })}

      {groups.length > PAGE_SIZE && (
        <CustomPagination
          count={groups.length}
          pageSize={PAGE_SIZE}
          page={currentPage}
          onPageChange={setPage}
        />
      )}
    </Flex>
  );
};

export default LogsList;

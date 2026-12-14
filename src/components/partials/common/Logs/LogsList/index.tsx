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
import { cn } from "@/lib/utils";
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
  const { t } = useTranslation();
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
          : displayGroups.map((group) => (
              <div key={group.key} className="relative">
                <Inline
                  position="relative"
                  zIndex="10"
                  gap="xl"
                  align="center"
                  marginBottom="xl"
                >
                  <div
                    className="hidden md:block h-3 w-3 shrink-0 rounded-full border-2 border-slate-950 bg-bpim-primary ml-5.25"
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
                    className="px-2 py-0 font-mono text-[10px]"
                  >
                    {group.logs.length} logs
                  </Badge>
                </Inline>

                {granularity !== "day" ? (
                  <Link
                    href={{
                      pathname: getSummaryPath(
                        userId ?? "",
                        version,
                        granularity,
                        group.representativeDate,
                      ),
                      query: { groupedBy },
                    }}
                    className="block md:ml-12"
                  >
                    <div
                      className={cn(
                        "rounded-xl border border-bpim-border bg-bpim-surface p-4",
                        "transition-colors hover:bg-bpim-overlay/30 cursor-pointer",
                      )}
                    >
                      <Inline gap="4xl" align="stretch">
                        <Stack gap="none">
                          <Text
                            variant="inherit"
                            size="10px"
                            weight="bold"
                            color="muted"
                            tracking="wider"
                            transform="uppercase"
                          >
                            {t("logs.totalUpdates")}
                          </Text>
                          <Text
                            variant="inherit"
                            size="lg"
                            weight="bold"
                            color="text"
                          >
                            {group.totalUpdates}{" "}
                            <Text
                              variant="inherit"
                              size="xs"
                              weight="normal"
                              color="muted"
                            >
                              songs
                            </Text>
                          </Text>
                        </Stack>
                        <Stack gap="none">
                          <Text
                            variant="inherit"
                            size="10px"
                            weight="bold"
                            color="muted"
                            tracking="wider"
                            transform="uppercase"
                          >
                            {t("logs.totalBpiDelta")}
                          </Text>
                          <Text
                            variant="inherit"
                            as="span"
                            className={cn(
                              "text-lg font-bold",
                              group.totalBpiDelta >= 0
                                ? "text-bpim-success"
                                : "text-bpim-danger",
                            )}
                          >
                            {group.totalBpiDelta >= 0 ? "+" : ""}
                            {group.totalBpiDelta.toFixed(2)}
                          </Text>
                        </Stack>
                      </Inline>
                    </div>
                  </Link>
                ) : (
                  <>
                    <div
                      className={cn(
                        "mb-4 rounded-xl border border-bpim-border bg-bpim-surface p-4",
                        "md:ml-12",
                      )}
                    >
                      <Inline gap="xl" wrap align="center" justify="between">
                        <Inline gap="4xl" align="stretch">
                          <Stack gap="none">
                            <Text
                              variant="inherit"
                              size="10px"
                              weight="bold"
                              color="muted"
                              tracking="wider"
                              transform="uppercase"
                            >
                              {t("logs.totalUpdates")}
                            </Text>
                            <Text
                              variant="inherit"
                              size="lg"
                              weight="bold"
                              color="text"
                            >
                              {group.totalUpdates}{" "}
                              <Text
                                variant="inherit"
                                size="xs"
                                weight="normal"
                                color="muted"
                              >
                                songs
                              </Text>
                            </Text>
                          </Stack>
                          <Stack gap="none">
                            <Text
                              variant="inherit"
                              size="10px"
                              weight="bold"
                              color="muted"
                              tracking="wider"
                              transform="uppercase"
                            >
                              {t("logs.totalBpiDelta")}
                            </Text>
                            <Text
                              variant="inherit"
                              as="span"
                              className={cn(
                                "text-lg font-bold",
                                group.totalBpiDelta >= 0
                                  ? "text-bpim-success"
                                  : "text-bpim-danger",
                              )}
                            >
                              {group.totalBpiDelta >= 0 ? "+" : ""}
                              {group.totalBpiDelta.toFixed(2)}
                            </Text>
                          </Stack>
                        </Inline>
                        <Button
                          asChild
                          variant="outline"
                          size="sm"
                          borderColor="default"
                          hoverBackground="overlay-muted"
                        >
                          <Link
                            href={{
                              pathname: `/users/${userId}/logs/${version}/summary/${group.representativeDate}`,
                              query: { groupedBy },
                            }}
                          >
                            {t("logs.viewDetail")}
                          </Link>
                        </Button>
                      </Inline>
                    </div>
                    <Stack mdMarginLeft="6xl" gap="lg">
                      {group.logs.map((log) => (
                        <LogsCard key={log.batchId} log={log} />
                      ))}
                    </Stack>
                  </>
                )}
              </div>
            ))}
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

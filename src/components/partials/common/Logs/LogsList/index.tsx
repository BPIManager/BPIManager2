import { useState, useMemo } from "react";
import { useBatchesList } from "@/hooks/batches/useBatchesList";
import type { UpdateLog } from "@/types/logs/batches";
import LogsCard from "../LogsCard/ui";
import { LogsGroupSkeleton } from "../LogsCard/skeleton";
import { NoDataAlert } from "@/components/partials/common/DashBoard/NoData";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import CustomPagination from "@/components/partials/common/ListControls/Pagination/ui";
import Link from "next/link";
import dayjs from "@/lib/dayjs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRightLeft } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { TranslationKey } from "@/lib/i18n/translations";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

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
      <Flex direction="col" align="center" justify="center" gap={4} padY="3xl">
        <Box asChild textAlign="center" maxW="md">
          <DashCard gap={4} padding="lg">
            <Box as={ArrowRightLeft} mx="auto" h={8} w={8} tone="primary" />
            <Text as="p" textStyle="lead" tone="muted">
              {t("logs.versionCompareDesc")}
            </Text>
            <Box asChild w="full">
              <Button asChild variant="default">
                <Link href={`/users/${userId}/logs/${version}/summary/version`}>
                  {t("logs.versionCompareBtn")}
                </Link>
              </Button>
            </Box>
          </DashCard>
        </Box>
      </Flex>
    );
  }

  if (!isLoading && logs?.length === 0) {
    return <NoDataAlert />;
  }

  return (
    <Flex direction="col" gap={8} position="relative" minH="[50vh]" padB="4xl">
      <Flex position="relative" direction="col" gap={8} pad="lg">
        <Swatch
          paint="track"
          shape="square"
          position="absolute"
          left={10}
          top={10}
          bottom={24}
          w={0.5}
          display={{ base: "hidden", md: "block" }}
          aria-hidden="true"
        />

        {isLoading
          ? [...new Array(3)].map((_, i) => <LogsGroupSkeleton key={i} />)
          : displayGroups.map((group) => (
              <Flex direction="col" gap={4} key={group.key} position="relative">
                <Flex position="relative" z={10} align="center">
                  <Box
                    display={{ base: "hidden", md: "flex" }}
                    w={12}
                    shrink={0}
                    justify="center"
                    aria-hidden="true"
                  >
                    <Box
                      h={3}
                      w={3}
                      rounded="full"
                      border={2}
                      borderColor="slate-950"
                      bg="bpim-primary"
                    />
                  </Box>
                  <Flex align="center" gap={4}>
                    <Text as="h2" textStyle="display" tone="default">
                      {group.label}
                    </Text>
                    <Box
                      asChild
                      padX="sm"
                      padY="none"
                      textStyle="caption"
                      numeric
                    >
                      <Badge variant="secondary">
                        {group.logs.length} logs
                      </Badge>
                    </Box>
                  </Flex>
                </Flex>

                <Flex direction="col" gap={4} padL={{ md: "3xl" }}>
                  {granularity !== "day" ? (
                    <Box asChild display="block">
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
                      >
                        <Surface padding="lg" interactive cursor="pointer">
                          <Flex gap={8}>
                            <Flex direction="col">
                              <Text textStyle="label" tone="muted">
                                {t("logs.totalUpdates")}
                              </Text>
                              <Text textStyle="title" tone="default">
                                {group.totalUpdates}{" "}
                                <Text textStyle="body" tone="muted">
                                  songs
                                </Text>
                              </Text>
                            </Flex>
                            <Flex direction="col">
                              <Text textStyle="label" tone="muted">
                                {t("logs.totalBpiDelta")}
                              </Text>
                              <Text
                                textStyle="title"
                                tone={
                                  group.totalBpiDelta >= 0
                                    ? "success"
                                    : "danger"
                                }
                              >
                                {group.totalBpiDelta >= 0 ? "+" : ""}
                                {group.totalBpiDelta.toFixed(2)}
                              </Text>
                            </Flex>
                          </Flex>
                        </Surface>
                      </Link>
                    </Box>
                  ) : (
                    <>
                      <Surface padding="lg">
                        <Flex
                          wrap="wrap"
                          align="center"
                          justify="between"
                          gap={4}
                        >
                          <Flex gap={8}>
                            <Flex direction="col">
                              <Text textStyle="label" tone="muted">
                                {t("logs.totalUpdates")}
                              </Text>
                              <Text textStyle="title" tone="default">
                                {group.totalUpdates}{" "}
                                <Text textStyle="body" tone="muted">
                                  songs
                                </Text>
                              </Text>
                            </Flex>
                            <Flex direction="col">
                              <Text textStyle="label" tone="muted">
                                {t("logs.totalBpiDelta")}
                              </Text>
                              <Text
                                textStyle="title"
                                tone={
                                  group.totalBpiDelta >= 0
                                    ? "success"
                                    : "danger"
                                }
                              >
                                {group.totalBpiDelta >= 0 ? "+" : ""}
                                {group.totalBpiDelta.toFixed(2)}
                              </Text>
                            </Flex>
                          </Flex>
                          <Button
                            shape="pill"
                            asChild
                            variant="outline"
                            size="sm"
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
                        </Flex>
                      </Surface>
                      <Flex direction="col" gap={3}>
                        {group.logs.map((log) => (
                          <LogsCard key={log.batchId} log={log} />
                        ))}
                      </Flex>
                    </>
                  )}
                </Flex>
              </Flex>
            ))}
      </Flex>

      {!isLoading && groupedLogs.length > PAGE_SIZE && (
        <Box>
          <CustomPagination
            count={groupedLogs.length}
            pageSize={PAGE_SIZE}
            page={page}
            onPageChange={setPage}
          />
        </Box>
      )}
    </Flex>
  );
};

export default LogsList;

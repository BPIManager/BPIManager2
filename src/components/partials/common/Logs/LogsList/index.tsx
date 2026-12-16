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
      <Flex direction="col" align="center" justify="center" gap={4} py={12}>
        <Box asChild p={6} textAlign="center" maxW="md">
          <DashCard>
            <Box
              as={ArrowRightLeft}
              mx="auto"
              mb={3}
              h={8}
              w={8}
              color="bpim-primary"
            />
            <Text as="p" fontSize="sm" color="bpim-muted" mb={4}>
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
    <Box position="relative" minH="[50vh]" pb={24}>
      <Flex position="relative" direction="col" gap={10} p={4}>
        <Box
          position="absolute"
          left={10}
          top={10}
          bottom={24}
          w={0.5}
          bg="bpim-surface-2"
          display={{ base: "hidden", md: "block" }}
          aria-hidden="true"
        />

        {isLoading
          ? [...new Array(3)].map((_, i) => <LogsGroupSkeleton key={i} />)
          : displayGroups.map((group) => (
              <Box key={group.key} position="relative">
                <Flex position="relative" z={10} mb={4} align="center" gap={4}>
                  <Box
                    display={{ base: "hidden", md: "block" }}
                    h={3}
                    w={3}
                    shrink={0}
                    rounded="full"
                    border={2}
                    borderColor="slate-950"
                    bg="bpim-primary"
                    ml={5.25}
                    aria-hidden="true"
                  />
                  <Text
                    as="h2"
                    fontSize="xl"
                    fontWeight="bold"
                    color="bpim-text"
                  >
                    {group.label}
                  </Text>
                  <Box asChild px={2} py={0} fontFamily="mono" fontSize="2xs">
                    <Badge variant="secondary">{group.logs.length} logs</Badge>
                  </Box>
                </Flex>

                {granularity !== "day" ? (
                  <Box asChild display="block" ml={{ md: 12 }}>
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
                      <Box
                        rounded="xl"
                        border
                        borderColor="bpim-border"
                        bg="bpim-surface"
                        p={4}
                        transition="colors"
                        cursor="pointer"
                        _hover={{ bg: "bpim-overlay/30" }}
                      >
                        <Flex gap={8}>
                          <Flex direction="col">
                            <Text
                              fontSize="2xs"
                              fontWeight="bold"
                              color="bpim-muted"
                            >
                              {t("logs.totalUpdates")}
                            </Text>
                            <Text
                              fontSize="lg"
                              fontWeight="bold"
                              color="bpim-text"
                            >
                              {group.totalUpdates}{" "}
                              <Text
                                fontSize="xs"
                                fontWeight="normal"
                                color="bpim-muted"
                              >
                                songs
                              </Text>
                            </Text>
                          </Flex>
                          <Flex direction="col">
                            <Text
                              fontSize="2xs"
                              fontWeight="bold"
                              color="bpim-muted"
                            >
                              {t("logs.totalBpiDelta")}
                            </Text>
                            <Text
                              fontSize="lg"
                              fontWeight="bold"
                              color={
                                group.totalBpiDelta >= 0
                                  ? "bpim-success"
                                  : "bpim-danger"
                              }
                            >
                              {group.totalBpiDelta >= 0 ? "+" : ""}
                              {group.totalBpiDelta.toFixed(2)}
                            </Text>
                          </Flex>
                        </Flex>
                      </Box>
                    </Link>
                  </Box>
                ) : (
                  <>
                    <Box
                      mb={4}
                      rounded="xl"
                      border
                      borderColor="bpim-border"
                      bg="bpim-surface"
                      p={4}
                      ml={{ md: 12 }}
                    >
                      <Flex
                        wrap="wrap"
                        align="center"
                        justify="between"
                        gap={4}
                      >
                        <Flex gap={8}>
                          <Flex direction="col">
                            <Text
                              fontSize="2xs"
                              fontWeight="bold"
                              color="bpim-muted"
                            >
                              {t("logs.totalUpdates")}
                            </Text>
                            <Text
                              fontSize="lg"
                              fontWeight="bold"
                              color="bpim-text"
                            >
                              {group.totalUpdates}{" "}
                              <Text
                                fontSize="xs"
                                fontWeight="normal"
                                color="bpim-muted"
                              >
                                songs
                              </Text>
                            </Text>
                          </Flex>
                          <Flex direction="col">
                            <Text
                              fontSize="2xs"
                              fontWeight="bold"
                              color="bpim-muted"
                            >
                              {t("logs.totalBpiDelta")}
                            </Text>
                            <Text
                              fontSize="lg"
                              fontWeight="bold"
                              color={
                                group.totalBpiDelta >= 0
                                  ? "bpim-success"
                                  : "bpim-danger"
                              }
                            >
                              {group.totalBpiDelta >= 0 ? "+" : ""}
                              {group.totalBpiDelta.toFixed(2)}
                            </Text>
                          </Flex>
                        </Flex>
                        <Box
                          asChild
                          rounded="full"
                          borderColor="bpim-border"
                          _hover={{ bg: "bpim-overlay/50" }}
                        >
                          <Button asChild variant="outline" size="sm">
                            <Link
                              href={{
                                pathname: `/users/${userId}/logs/${version}/summary/${group.representativeDate}`,
                                query: { groupedBy },
                              }}
                            >
                              {t("logs.viewDetail")}
                            </Link>
                          </Button>
                        </Box>
                      </Flex>
                    </Box>
                    <Flex direction="col" gap={3} ml={{ md: 12 }}>
                      {group.logs.map((log) => (
                        <LogsCard key={log.batchId} log={log} />
                      ))}
                    </Flex>
                  </>
                )}
              </Box>
            ))}
      </Flex>

      {!isLoading && groupedLogs.length > PAGE_SIZE && (
        <Box mt={8}>
          <CustomPagination
            count={groupedLogs.length}
            pageSize={PAGE_SIZE}
            page={page}
            onPageChange={setPage}
          />
        </Box>
      )}
    </Box>
  );
};

export default LogsList;

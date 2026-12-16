"use client";

import { useRouter } from "next/router";
import { HelpCircle } from "lucide-react";
import { useMemo, useRef } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  TOP_RANKER_VERSIONS,
  getTopRankerAreaName,
} from "@/constants/iidx/topRankerAreas";
import { getVersionNameFromNumber } from "@/constants/iidx/versionTitles";
import { useTopRankersSummary } from "@/hooks/topRankers/useTopRankers";
import { useTranslation } from "@/hooks/common/useTranslation";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import SummaryTable from "./SummaryTable";
import TopRankersList from "./List";
import { areasInVersion, summarizeByArea } from "./summary";
import EmptyState from "@/components/ui/complex/feedback/empty-state/empty-state";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

const sectionClass =
  "rounded-2xl border border-bpim-border bg-bpim-bg/40 p-4 md:p-6 shadow-xl backdrop-blur-md";

const TopRankersContent = ({
  userId,
  version,
}: {
  userId: string;
  version: string;
}) => {
  const router = useRouter();
  const { t } = useTranslation();
  const { summary, error, isLoading } = useTopRankersSummary(userId);

  const listRef = useRef<HTMLElement>(null);
  const rows = useMemo(() => summarizeByArea(summary?.counts ?? []), [summary]);

  // 同じバージョンに全国と県別の両方があるため、一覧は選択中の1エリア分だけを出す。
  // `area`クエリが無い/データの無いエリアなら、そのバージョンで1位が最も多いエリアにする
  const versionAreas = useMemo(
    () => areasInVersion(summary?.counts ?? [], version),
    [summary, version],
  );
  const requestedArea = Number(router.query.area);
  const areaId = versionAreas.some((a) => a.areaId === requestedArea)
    ? requestedArea
    : (versionAreas[0]?.areaId ?? null);

  const go = (nextVersion: string, nextArea?: number) => {
    router.push(
      {
        pathname: `/users/${userId}/top-rankers/${nextVersion}`,
        query: nextArea === undefined ? {} : { area: nextArea },
      },
      undefined,
      { shallow: true },
    );
  };
  // バージョンだけ切り替えるときは、選択中のエリアを引き継ぐ（無ければ既定のエリアになる）
  const handleVersionChange = (next: string) => go(next, areaId ?? undefined);
  const handleAreaChange = (next: string) => go(version, Number(next));

  if (isLoading) {
    return (
      <Flex justify="center" py={12}>
        <LoadingSpinner />
      </Flex>
    );
  }
  if (error || !summary) return <FetchErrorState error={error} />;

  if (!summary.hasIidxId) {
    return (
      <Text
        as="p"
        textAlign="center"
        fontSize="sm"
        color="bpim-muted"
        className={sectionClass}
      >
        {t("topRankers.noIidxId")}
      </Text>
    );
  }

  return (
    <Flex direction="col" gap={4}>
      <section className={sectionClass}>
        <Flex
          as="h2"
          mb={3}
          align="center"
          gap={1.5}
          fontSize="sm"
          fontWeight="bold"
          color="bpim-text"
        >
          {t("topRankers.summary.title")}
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Box
                  as="button"
                  type="button"
                  aria-label={t("topRankers.help.source")}
                  color="bpim-muted"
                  transition="colors"
                  duration={200}
                  _hover={{ color: "bpim-text" }}
                >
                  <Box as={HelpCircle} h={4} w={4} />
                </Box>
              </TooltipTrigger>
              <Box
                asChild
                maxW={72}
                direction="col"
                align="start"
                gap={1.5}
                textAlign="left"
                fontWeight="normal"
              >
                <TooltipContent side="bottom">
                  {(
                    [
                      "topRankers.help.source",
                      "topRankers.help.matching",
                      "topRankers.help.duplicate",
                      "topRankers.help.notShown",
                    ] as const
                  ).map((key) => (
                    <Text key={key} display="block">
                      ・{t(key)}
                    </Text>
                  ))}
                </TooltipContent>
              </Box>
            </Tooltip>
          </TooltipProvider>
        </Flex>
        <SummaryTable
          rows={rows}
          currentVersion={version}
          currentAreaId={areaId}
          onSelectVersion={(nextVersion, nextArea) => {
            go(nextVersion, nextArea);
            listRef.current?.scrollIntoView({ behavior: "smooth" });
          }}
        />
      </section>

      <Flex
        as="section"
        ref={listRef}
        direction="col"
        gap={4}
        className={sectionClass}
      >
        <Grid cols={{ base: 1, sm: 2 }} gap={3}>
          <Flex minW={0} direction="col" gap={1}>
            <Text
              as="label"
              fontSize="2xs"
              fontWeight="bold"
              color="bpim-muted"
            >
              {t("topRankers.version.label")}
            </Text>
            <Select value={version} onValueChange={handleVersionChange}>
              <Box asChild w="full">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
              </Box>
              <SelectContent>
                {[...TOP_RANKER_VERSIONS].reverse().map((v) => (
                  <SelectItem key={v} value={v}>
                    {getVersionNameFromNumber(v)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Flex>
          <Flex minW={0} direction="col" gap={1}>
            <Text
              as="label"
              fontSize="2xs"
              fontWeight="bold"
              color="bpim-muted"
            >
              {t("topRankers.area.label")}
            </Text>
            <Select
              value={areaId === null ? "" : String(areaId)}
              onValueChange={handleAreaChange}
              disabled={versionAreas.length === 0}
            >
              <Box asChild w="full">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
              </Box>
              <SelectContent>
                {versionAreas.map((a) => (
                  <SelectItem key={a.areaId} value={String(a.areaId)}>
                    {getTopRankerAreaName(a.areaId)} ({a.count}
                    {t("topRankers.summary.unit")})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Flex>
        </Grid>
        {areaId === null ? (
          <EmptyState size="compact" title={t("topRankers.list.empty")} />
        ) : (
          <TopRankersList userId={userId} version={version} areaId={areaId} />
        )}
      </Flex>
    </Flex>
  );
};

export default TopRankersContent;

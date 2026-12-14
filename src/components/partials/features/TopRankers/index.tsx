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
import FetchErrorState from "@/components/partials/common/ErrorStates/FetchErrorState";
import SummaryTable from "./SummaryTable";
import TopRankersList from "./List";
import { areasInVersion, summarizeByArea } from "./summary";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack, Grid } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";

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
      <Inline gap="none" align="stretch" justify="center" paddingY="6xl">
        <LoadingSpinner />
      </Inline>
    );
  }
  if (error || !summary) return <FetchErrorState error={error} />;

  if (!summary.hasIidxId) {
    return (
      <Stack
        as="p"
        radius="prominent"
        border="default"
        background="background-soft"
        padding="xl"
        mdPadding="3xl"
        shadow="xl"
        backdropBlur="md"
        textAlign="center"
        textSize="sm"
        foreground="muted"
      >
        {t("topRankers.noIidxId")}
      </Stack>
    );
  }

  return (
    <Stack gap="xl">
      <section className={sectionClass}>
        <Inline asChild align="center" gap="sm">
          <Text as="h2" variant="strong" marginBottom="lg">
            {t("topRankers.summary.title")}
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    aria-label={t("topRankers.help.source")}
                    foreground="muted"
                    transition="colors"
                    hoverForeground="text"
                    transitionDuration="normal"
                  >
                    <HelpCircle className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent
                  side="bottom"
                  className="max-w-72 flex-col items-start gap-1.5 text-left font-normal"
                >
                  {(
                    [
                      "topRankers.help.source",
                      "topRankers.help.matching",
                      "topRankers.help.duplicate",
                      "topRankers.help.notShown",
                    ] as const
                  ).map((key) => (
                    <Text key={key} as="span" variant="inherit" display="block">
                      ・{t(key)}
                    </Text>
                  ))}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </Text>
        </Inline>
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

      <section ref={listRef} className={`${sectionClass} flex flex-col gap-4`}>
        <Grid gap="lg" columns={1} smColumns={2}>
          <Stack gap="xs" minWidth="0">
            <Text
              as="label"
              variant="inherit"
              size="10px"
              weight="bold"
              tracking="widest"
              color="muted"
              transform="uppercase"
            >
              {t("topRankers.version.label")}
            </Text>
            <Select value={version} onValueChange={handleVersionChange}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[...TOP_RANKER_VERSIONS].reverse().map((v) => (
                  <SelectItem key={v} value={v}>
                    {getVersionNameFromNumber(v)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Stack>
          <Stack gap="xs" minWidth="0">
            <Text
              as="label"
              variant="inherit"
              size="10px"
              weight="bold"
              tracking="widest"
              color="muted"
              transform="uppercase"
            >
              {t("topRankers.area.label")}
            </Text>
            <Select
              value={areaId === null ? "" : String(areaId)}
              onValueChange={handleAreaChange}
              disabled={versionAreas.length === 0}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {versionAreas.map((a) => (
                  <SelectItem key={a.areaId} value={String(a.areaId)}>
                    {getTopRankerAreaName(a.areaId)} ({a.count}
                    {t("topRankers.summary.unit")})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Stack>
        </Grid>
        {areaId === null ? (
          <Text paddingY="3xl" as="p" variant="muted" align="center">
            {t("topRankers.list.empty")}
          </Text>
        ) : (
          <TopRankersList userId={userId} version={version} areaId={areaId} />
        )}
      </section>
    </Stack>
  );
};

export default TopRankersContent;

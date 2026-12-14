import SegmentedControl from "@/components/ui/complex/filter/segmented-control";
import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import { Skeleton } from "@/components/ui/skeleton";
import HelpTooltip, { HelpSection } from "@/components/ui/help-tooltip";
import { useTranslation } from "@/hooks/common/useTranslation";
import dayjs from "@/lib/dayjs";
import ArenaChart from "./chart";
import ActivePlayers from "./ActivePlayers";
import type { ComponentProps } from "react";
import {
  type Granularity,
  type ArenaHistoryState,
  type ArenaSummaryStats,
} from "@/hooks/arena/useArenaHistory";
import type {
  ArenaEventEntry,
  ArenaVersionMetadata,
} from "@/lib/cron/arena/types";
import Text from "@/components/ui/complex/typography/text";
import { Grid, Inline, Stack } from "@/components/ui/complex/layout/layout";
import SelectControl from "@/components/ui/complex/filter/select-control";

const ArenaSummaryCards = ({ stats }: { stats: ArenaSummaryStats }) => {
  const { t } = useTranslation();
  const items = [
    {
      label: t("dashboard.arenaHistory.summary.bestClass"),
      value: stats.bestClass ?? "-",
    },
    {
      label: t("dashboard.arenaHistory.summary.bestA1Continue"),
      value: stats.bestA1Continue !== null ? `${stats.bestA1Continue}回` : "-",
    },
    {
      label: t("dashboard.arenaHistory.summary.bestRank"),
      value: stats.bestRank !== null ? `${stats.bestRank}位` : "-",
    },
  ];
  return (
    <Grid gap="md" columns={3} marginBottom="xl">
      {items.map(({ label, value }) => (
        <div
          key={label}
          className="rounded-lg border border-bpim-border bg-bpim-surface-2 px-3 py-2 text-center"
        >
          <Text variant="inherit" as="p" size="9px" color="muted">
            {label}
          </Text>
          <Text
            variant="inherit"
            as="p"
            size="sm"
            weight="black"
            color="text"
            marginTop="micro"
          >
            {value}
          </Text>
        </div>
      ))}
    </Grid>
  );
};

const ArenaHistoryHelpContent = () => {
  const { t } = useTranslation();
  return (
    <>
      <HelpSection title={t("dashboard.arenaHistory.help.overviewTitle")}>
        <p>{t("dashboard.arenaHistory.help.overviewDesc")}</p>
      </HelpSection>
      <HelpSection title={t("dashboard.arenaHistory.help.dataTitle")}>
        <p>{t("dashboard.arenaHistory.help.dataDesc")}</p>
      </HelpSection>
      <HelpSection title={t("dashboard.arenaHistory.help.chartTitle")}>
        <p>{t("dashboard.arenaHistory.help.chartDesc")}</p>
      </HelpSection>
      <HelpSection title={t("dashboard.arenaHistory.help.granularityTitle")}>
        <Stack asChild gap="xs">
          <ul>
            <li>{t("dashboard.arenaHistory.help.granularityDay")}</li>
            <li>{t("dashboard.arenaHistory.help.granularityWeek")}</li>
            <li>{t("dashboard.arenaHistory.help.granularitySeason")}</li>
          </ul>
        </Stack>
      </HelpSection>
      <HelpSection title={t("dashboard.arenaHistory.help.aggregationTitle")}>
        <p>{t("dashboard.arenaHistory.help.aggregationDesc")}</p>
      </HelpSection>
    </>
  );
};

export interface OfficialArenaHistoryCardUIProps {
  metadata: ArenaVersionMetadata | undefined;
  metaLoading: boolean;
  selectedIndex: number;
  onSelectIndex: (i: number) => void;
  dataLoading: boolean;
  state: ArenaHistoryState;
  /** 選択中のイベントが開催中か */
  isLive: boolean;
  activePlayers: ComponentProps<typeof ActivePlayers>;
  showActivePlayers?: boolean;
}

const OfficialArenaHistoryCardUI = ({
  metadata,
  metaLoading,
  selectedIndex,
  onSelectIndex,
  dataLoading,
  state,
  isLive,
  activePlayers,
  showActivePlayers = false,
}: OfficialArenaHistoryCardUIProps) => {
  const { t } = useTranslation();
  const {
    granularity,
    setGranularity,
    countdown,
    isUpcoming,
    hasNoData,
    processedData,
    maxWinsDelta,
    hasRank,
    hasWins,
    summaryStats,
  } = state;

  const events = metadata?.events ?? [];
  const selectedEvent: ArenaEventEntry | undefined = events[selectedIndex];

  const granularityOptions: { value: Granularity; label: string }[] = [
    { value: "day", label: t("dashboard.arenaHistory.granularity.day") },
    { value: "week", label: t("dashboard.arenaHistory.granularity.week") },
    { value: "season", label: t("dashboard.arenaHistory.granularity.season") },
  ];

  return (
    <DashboardCard>
      <Inline gap="none" align="center" justify="between" marginBottom="lg">
        <Inline gap="md" align="center">
          <Text variant="inherit" as="p" size="sm" weight="black" color="text">
            {t("dashboard.arenaHistory.title")}
          </Text>
          <HelpTooltip align="right">
            <ArenaHistoryHelpContent />
          </HelpTooltip>
        </Inline>
        {metaLoading ? (
          <Skeleton className="h-7 w-40 rounded-md" />
        ) : events.length > 0 ? (
          <SelectControl
            label={t("dashboard.arenaHistory.title")}
            value={String(selectedIndex)}
            onValueChange={(value) => onSelectIndex(Number(value))}
            className="text-xs font-bold"
            size="sm"
            options={events.map(({ round }, index) => ({
              value: String(index),
              label: t("dashboard.arenaHistory.round").replace("{n}", String(round)),
            }))}
          />
        ) : null}
      </Inline>

      {selectedEvent && (
        <Inline gap="none" align="center" justify="between" marginBottom="xl">
          <Text as="p" variant="caption">
            {dayjs(selectedEvent.start).tz().format("YYYY/M/D HH:mm")}
            {" 〜 "}
            {dayjs(selectedEvent.end).tz().format("YYYY/M/D HH:mm")} JST
          </Text>
          <SegmentedControl
            label={t("filter.granularity")}
            value={granularity}
            onValueChange={setGranularity}
            options={granularityOptions}
          />
        </Inline>
      )}

      {isUpcoming && countdown && (
        <div className="mb-5 rounded-xl border border-bpim-primary/20 bg-bpim-primary/5 px-4 py-4 text-center">
          <Text
            as="p"
            variant="strong-small"
            marginBottom="md"
            color="primary-dim"
          >
            {t("dashboard.arenaHistory.countdown.until").replace(
              "{n}",
              String(selectedEvent?.round ?? ""),
            )}
          </Text>
          <Inline gap="xs" align="end" justify="center">
            {[
              {
                value: countdown.d,
                key: "dashboard.arenaHistory.countdown.day" as const,
              },
              {
                value: countdown.h,
                key: "dashboard.arenaHistory.countdown.hour" as const,
              },
              {
                value: countdown.m,
                key: "dashboard.arenaHistory.countdown.min" as const,
              },
              {
                value: countdown.s,
                key: "dashboard.arenaHistory.countdown.sec" as const,
              },
            ].map(({ value, key }, i) => (
              <Inline key={key} gap="micro" align="end">
                {i > 0 && (
                  <Text
                    as="span"
                    variant="inherit"
                    marginBottom="xs"
                    size="lg"
                    weight="black"
                    color="primary-40"
                  >
                    :
                  </Text>
                )}
                <Stack gap="none" align="center">
                  <Text
                    variant="inherit"
                    size="2xl"
                    weight="black"
                    color="primary"
                    family="mono"
                    tabular
                  >
                    {value}
                  </Text>
                  <Text variant="inherit" size="9px" color="muted">
                    {t(key)}
                  </Text>
                </Stack>
              </Inline>
            ))}
          </Inline>
        </div>
      )}

      {!isUpcoming && hasNoData && !dataLoading && (
        <Text paddingY="4xl" as="p" variant="supporting" align="center">
          {t("dashboard.arenaHistory.noData")}
        </Text>
      )}

      {dataLoading && <Skeleton className="h-56 w-full rounded-lg" />}

      {!isUpcoming && summaryStats && !dataLoading && (
        <ArenaSummaryCards stats={summaryStats} />
      )}

      {processedData && (
        <ArenaChart
          data={processedData}
          maxWinsDelta={maxWinsDelta}
          hasRank={hasRank}
          hasWins={hasWins}
        />
      )}

      {isLive && showActivePlayers && <ActivePlayers {...activePlayers} />}
    </DashboardCard>
  );
};

export default OfficialArenaHistoryCardUI;

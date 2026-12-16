import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { Skeleton } from "@/components/ui/skeleton";
import HelpTooltip, {
  HelpSection,
} from "@/components/ui/complex/feedback/help-tooltip/help-tooltip";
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
import SegmentedControl from "@/components/ui/complex/navigation/segmented-control/segmented-control";
import EmptyState from "@/components/ui/complex/feedback/empty-state/empty-state";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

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
    <Grid mb={4} cols={3} gap={2}>
      {items.map(({ label, value }) => (
        <Box
          key={label}
          rounded="lg"
          border
          borderColor="bpim-border"
          bg="bpim-surface-2"
          px={3}
          py={2}
          textAlign="center"
        >
          <Text as="p" fontSize="2xs" color="bpim-muted">
            {label}
          </Text>
          <Text
            as="p"
            mt={0.5}
            fontSize="sm"
            fontWeight="black"
            color="bpim-text"
          >
            {value}
          </Text>
        </Box>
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
        <Flex as="ul" direction="col" gap={1}>
          <li>{t("dashboard.arenaHistory.help.granularityDay")}</li>
          <li>{t("dashboard.arenaHistory.help.granularityWeek")}</li>
          <li>{t("dashboard.arenaHistory.help.granularitySeason")}</li>
        </Flex>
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

  const GRANULARITY_OPTIONS: { id: Granularity; label: string }[] = [
    { id: "day", label: t("dashboard.arenaHistory.granularity.day") },
    { id: "week", label: t("dashboard.arenaHistory.granularity.week") },
    { id: "season", label: t("dashboard.arenaHistory.granularity.season") },
  ];

  return (
    <DashCard>
      <Flex mb={3} align="center" justify="between">
        <Flex align="center" gap={2}>
          <Text as="p" fontSize="sm" fontWeight="black" color="bpim-text">
            {t("dashboard.arenaHistory.title")}
          </Text>
          <HelpTooltip align="right">
            <ArenaHistoryHelpContent />
          </HelpTooltip>
        </Flex>
        {metaLoading ? (
          <Box asChild h={7} w={40} rounded="md">
            <Skeleton />
          </Box>
        ) : events.length > 0 ? (
          <Box
            asChild
            rounded="md"
            border
            borderColor="bpim-border"
            bg="bpim-surface-2"
            px={2}
            py={1}
            fontSize="xs"
            fontWeight="bold"
            color="bpim-text"
            _focus={{ outline: "none" }}
          >
            <select
              value={selectedIndex}
              onChange={(e) => onSelectIndex(Number(e.target.value))}
            >
              {events.map((ev, i) => (
                <option key={ev.round} value={i}>
                  {t("dashboard.arenaHistory.round").replace(
                    "{n}",
                    String(ev.round),
                  )}
                </option>
              ))}
            </select>
          </Box>
        ) : null}
      </Flex>

      {selectedEvent && (
        <Flex mb={4} align="center" justify="between">
          <Text as="p" fontSize="2xs" color="bpim-muted">
            {dayjs(selectedEvent.start).tz().format("YYYY/M/D HH:mm")}
            {" 〜 "}
            {dayjs(selectedEvent.end).tz().format("YYYY/M/D HH:mm")} JST
          </Text>
          <SegmentedControl
            size="sm"
            label={t("dashboard.arenaHistory.granularity.day")}
            value={granularity}
            onChange={setGranularity}
            options={GRANULARITY_OPTIONS.map(({ id, label }) => ({
              value: id,
              label,
            }))}
          />
        </Flex>
      )}

      {isUpcoming && countdown && (
        <Box
          mb={5}
          rounded="xl"
          border
          borderColor="bpim-primary/20"
          bg="bpim-primary/5"
          px={4}
          py={4}
          textAlign="center"
        >
          <Text
            as="p"
            mb={2}
            fontSize="2xs"
            fontWeight="bold"
            color="bpim-primary/70"
          >
            {t("dashboard.arenaHistory.countdown.until").replace(
              "{n}",
              String(selectedEvent?.round ?? ""),
            )}
          </Text>
          <Flex align="end" justify="center" gap={1}>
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
              <Flex key={key} align="end" gap={0.5}>
                {i > 0 && (
                  <Text
                    mb={1}
                    fontSize="lg"
                    fontWeight="black"
                    color="bpim-primary/40"
                  >
                    :
                  </Text>
                )}
                <Flex direction="col" align="center">
                  <Text
                    fontFamily="mono"
                    fontSize="2xl"
                    fontWeight="black"
                    tabularNums
                    color="bpim-primary"
                  >
                    {value}
                  </Text>
                  <Text fontSize="2xs" color="bpim-muted">
                    {t(key)}
                  </Text>
                </Flex>
              </Flex>
            ))}
          </Flex>
        </Box>
      )}

      {!isUpcoming && hasNoData && !dataLoading && (
        <EmptyState size="compact" title={t("dashboard.arenaHistory.noData")} />
      )}

      {dataLoading && (
        <Box asChild h={56} w="full" rounded="lg">
          <Skeleton />
        </Box>
      )}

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
    </DashCard>
  );
};

export default OfficialArenaHistoryCardUI;

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import dayjs from "@/lib/dayjs";
import BpiText from "@/components/ui/complex/iidx/bpi-text/bpi-text";
import LampBar from "@/components/ui/complex/iidx/lamp-bar/lamp-bar";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Grid from "@/components/ui/complex/layout/box/grid";
import type { TopScore } from "@/types/logs/batches";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { LogGranularity, LogGroup } from "@/utils/logs/groupLogs";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

export const formatDelta = (diff: number) =>
  `${diff > 0 ? "+" : ""}${diff.toFixed(2)}`;

export const deltaTone = (diff: number) => {
  const rounded = Number(diff.toFixed(2));
  return rounded > 0 ? "primary" : rounded < 0 ? "danger" : "subtle";
};

/** カードの左の日付。日は日にちと曜日、週は月曜と日曜、月は月だけ */
const dateLabel = (
  key: string,
  granularity: LogGranularity,
  locale: string,
) => {
  if (granularity === "month") return { main: String(Number(key.slice(5))) };
  const d = dayjs.tz(key);
  if (granularity === "week")
    return {
      main: d.format("M/D"),
      sub: `〜${d.endOf("isoWeek").format("M/D")}`,
    };
  return {
    main: d.format("D"),
    sub: new Intl.DateTimeFormat(locale, {
      weekday: "short",
      timeZone: "Asia/Tokyo",
    }).format(d.toDate()),
  };
};

interface LogsCardProps {
  group: LogGroup;
  granularity: LogGranularity;
  href: { pathname: string; query: Record<string, string> };
  /** 同じ日に何度もインポートしたとき、1 回ごとの時刻と曲数を下に並べる */
  batchHref?: (batchId: string) => LogsCardProps["href"];
}

/** スマホで並べる曲の数。1 日を短くして、画面に多くの日を入れる */
const MOBILE_SONGS = 8;

const TopSong = ({ score }: { score: TopScore }) => (
  <Flex align="center" gap={2} minW={0}>
    <LampBar placement="inline" clearState={score.clearState} />
    <Text textStyle="body" tone="default" truncate flex={1}>
      {score.title}
    </Text>
    <Text textStyle="bodyStrong" numeric>
      <BpiText bpi={score.bpi} digits={1} />
    </Text>
  </Flex>
);

/** 更新ログ一覧の 1 日（1 週・1 か月）。左に日付と総合BPI・その伸び、右に BPI の高い更新曲を並べる */
const LogsCard = ({ group, granularity, href, batchHref }: LogsCardProps) => {
  const { t, tFormat, locale } = useTranslation();
  const date = dateLabel(group.key, granularity, locale);

  return (
    <Box asChild overflow="hidden">
      <DashCard hue="growth" padding="none">
        <Surface
          as={Link}
          href={href}
          variant="ghost"
          shape="square"
          interactive
          display="flex"
          direction={{ base: "col", md: "row" }}
          align={{ md: "center" }}
          gap={{ base: 3, md: 6 }}
          padding="lg"
        >
          <Flex align="center" gap={4} shrink={0} w={{ md: 75 }}>
            <Flex
              direction="col"
              align="center"
              shrink={0}
              w={granularity === "week" ? 14 : 8}
              numeric
            >
              <Text textStyle="title" tone="default">
                {date.main}
              </Text>
              <Text textStyle="caption" tone="muted">
                {date.sub ?? t("logs.list.monthUnit")}
              </Text>
            </Flex>
            <Flex direction="col" flex={1} minW={0} numeric whitespace="nowrap">
              <Text textStyle="caption" tone="muted">
                {t("profile.sidebar.totalBpi")}
              </Text>
              <Flex align="baseline" gap={2}>
                <Text textStyle="display" tone="default">
                  {group.totalBpi.toFixed(2)}
                </Text>
                <Text textStyle="heading" tone={deltaTone(group.bpiDelta)}>
                  {formatDelta(group.bpiDelta)}
                </Text>
              </Flex>
            </Flex>
            <Text textStyle="heading" numeric tone="default" shrink={0}>
              {granularity === "day"
                ? tFormat("dashboard.figure.songs", { count: group.songCount })
                : tFormat("logs.list.days", { count: group.dayCount })}
            </Text>
            <Box
              as={ChevronRight}
              h={4}
              w={4}
              shrink={0}
              tone="subtle"
              display={{ md: "hidden" }}
            />
          </Flex>

          <Box flex={1} minW={0}>
            <Grid cols={{ base: 2, md: 3 }} gapX={4} gapY={1}>
              {group.topScores.map((score, i) => (
                <Box
                  key={score.title}
                  minW={0}
                  display={{
                    base: i < MOBILE_SONGS ? "block" : "hidden",
                    md: "block",
                  }}
                >
                  <TopSong score={score} />
                </Box>
              ))}
            </Grid>
          </Box>
          <Box
            as={ChevronRight}
            h={4}
            w={4}
            shrink={0}
            tone="subtle"
            display={{ base: "hidden", md: "block" }}
          />
        </Surface>

        {batchHref &&
          group.logs.map((log) => (
            <Box key={log.batchId} rule="top">
              <Surface
                as={Link}
                href={batchHref(log.batchId)}
                variant="ghost"
                shape="square"
                interactive
                display="flex"
                align="center"
                justify="between"
                gap={3}
                padX="lg"
                padY="sm"
              >
                <Text textStyle="body" numeric tone="muted">
                  {dayjs(log.createdAt).tz().format("HH:mm")}
                </Text>
                <Flex
                  align="center"
                  gap={4}
                  textStyle="body"
                  numeric
                  tone="muted"
                >
                  <Text>
                    {tFormat("dashboard.figure.songs", {
                      count: log.songCount,
                    })}
                  </Text>
                  <Text w={12} textAlign="right">
                    {formatDelta(log.diff)}
                  </Text>
                  <Box as={ChevronRight} h={3.5} w={3.5} tone="subtle" />
                </Flex>
              </Surface>
            </Box>
          ))}
      </DashCard>
    </Box>
  );
};

export default LogsCard;

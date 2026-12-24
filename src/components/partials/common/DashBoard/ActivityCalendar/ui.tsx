"use client";

import HeatCell from "@/components/ui/complex/data/heat-cell/heat-cell";
import ScrollStrip from "@/components/ui/complex/layout/scroll-strip/scroll-strip";
import { useEffect, useMemo, useRef } from "react";
import dayjs from "@/lib/dayjs";
import NextLink from "next/link";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { useSingleOpen } from "@/hooks/common/useSingleOpen";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";
import CardLead from "@/components/ui/complex/layout/card-lead/card-lead";
import {
  ACTIVITY_WINDOW_DAYS,
  summarizeActivity,
} from "@/utils/dashboard/activitySummary";

interface ActivityData {
  date: string;
  count: number;
}

interface Props {
  data: ActivityData[];
  userId: string;
  version: string;
}

/** 件数が多いほど濃い、カードの種類の色 */
const ACTIVITY_COLORS = [
  "hsl(var(--bpim-overlay))",
  "hsl(var(--bpim-primary) / 0.28)",
  "hsl(var(--bpim-primary) / 0.5)",
  "hsl(var(--bpim-primary) / 0.75)",
  "hsl(var(--bpim-primary))",
] as const;

/** 色の段階ごとの件数。凡例にも出す */
const ACTIVITY_STEPS = [
  { count: 0, label: "0" },
  { count: 5, label: "1〜5" },
  { count: 15, label: "6〜15" },
  { count: 30, label: "16〜30" },
  { count: 31, label: "31〜" },
] as const;

const getActivityColor = (count: number, isFuture: boolean): string => {
  if (isFuture) return "transparent";
  if (count === 0) return ACTIVITY_COLORS[0];
  if (count <= 5) return ACTIVITY_COLORS[1];
  if (count <= 15) return ACTIVITY_COLORS[2];
  if (count <= 30) return ACTIVITY_COLORS[3];
  return ACTIVITY_COLORS[4];
};

interface ActivityCellProps {
  day: { date: string; count: number; isFuture: boolean };
  userId: string;
  version: string;
  /** 開閉状態は親が1つにまとめて持つ（素早い移動で複数が開いたままになるのを防ぐ） */
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** タッチ操作でのタップ。開閉をトグルする */
  onTap: () => void;
}

/**
 * 1日分のセル。ツールチップ内のボタンを押せるよう、Radix Tooltip の「内容へポインタを移せる」
 * 挙動に任せ、ホバー外れでの手動クローズはしない（分布カードのツールチップと同じ方式）。
 */
const ActivityCell = ({
  day,
  userId,
  version,
  open,
  onOpenChange,
  onTap,
}: ActivityCellProps) => {
  const { t } = useTranslation();

  return (
    <Tooltip open={open} onOpenChange={onOpenChange}>
      <TooltipTrigger asChild>
        <HeatCell
          color={getActivityColor(day.count, day.isFuture)}
          inert={day.isFuture}
          onMouseEnter={() => {
            if (!day.isFuture) onOpenChange(true);
          }}
          data-tooltip-trigger=""
          onClick={() => {
            if (day.isFuture) return;
            onTap();
            onOpenChange(true);
          }}
        />
      </TooltipTrigger>
      {!day.isFuture && (
        <Flex asChild direction="col" align="stretch" gap={2} pad="sm">
          <TooltipContent side="top">
            <Text
              as="p"
              whitespace="nowrap"
              textStyle="bodyStrong"
              tone="default"
            >
              {day.date}: {day.count}
              {t("dashboard.activity.countUnit")}
            </Text>
            <Box asChild h={6} textStyle="caption">
              <Button asChild size="sm" variant="secondary">
                <NextLink
                  href={`/users/${userId}/logs/${version}/summary/${day.date}?groupedBy=lastPlayed`}
                >
                  {t("dashboard.activity.viewSummary")}
                </NextLink>
              </Button>
            </Box>
          </TooltipContent>
        </Flex>
      )}
    </Tooltip>
  );
};

const ActivityCalendar = ({ data, userId, version }: Props) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { t, tFormat } = useTranslation();
  const { close: closeCells, getProps: getCellOpenProps } = useSingleOpen();

  const lastMonthStr = dayjs().tz().subtract(1, "month").format("YYYY-MM");

  const calendarDays = useMemo(() => {
    const days = [];
    const today = dayjs().tz().startOf("day");
    const endOfCalendar = dayjs().tz().endOf("week");
    const dataMap = new Map(
      data.map((d) => [dayjs(d.date).tz().format("YYYY-MM-DD"), d.count]),
    );
    for (let i = 370; i >= 0; i--) {
      const dateObj = endOfCalendar.subtract(i, "day");
      const dateStr = dateObj.format("YYYY-MM-DD");
      const isFuture = dateObj.isAfter(today, "day");
      days.push({ date: dateStr, count: dataMap.get(dateStr) ?? 0, isFuture });
    }
    return days;
  }, [data]);

  const todayStr = dayjs().tz().format("YYYY-MM-DD");
  const summary = useMemo(
    () => summarizeActivity(data, todayStr),
    [data, todayStr],
  );

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
    }
  }, [calendarDays]);

  return (
    <DashCard hue="activity" gap={3}>
      <CardLead
        figure={{
          value: String(summary.days),
          unit: tFormat("dashboard.figure.daysOf", {
            days: ACTIVITY_WINDOW_DAYS,
          }),
          label: t("dashboard.figure.activeDays"),
          sub: tFormat("dashboard.figure.activeWindow", {
            days: ACTIVITY_WINDOW_DAYS,
          }),
          aside: [
            {
              label: t("dashboard.figure.updates"),
              value: `${summary.count}${t("dashboard.activity.countUnit")}`,
            },
            {
              label: t("dashboard.figure.streak"),
              value: tFormat("dashboard.figure.days", {
                count: summary.streak,
              }),
            },
          ],
        }}
        title={t("dashboard.activity.title")}
        actions={
          <Box asChild h={6} textStyle="caption">
            <Button asChild size="sm" variant="outline">
              <NextLink
                href={`/users/${userId}/monthly-review/${lastMonthStr}?version=${version}`}
              >
                {t("monthlyReview.activityCalendar.button")}
              </NextLink>
            </Button>
          </Box>
        }
      />

      <ScrollStrip ref={scrollRef}>
        <Flex align="start" gap={3} style={{ minWidth: "720px" }}>
          <Grid
            textStyle="caption"
            tone="subtle"
            style={{
              gridTemplateRows: "repeat(7, 11px)",
              gap: "3px",
              marginTop: "2px",
            }}
          >
            <Box h={2.75} />
            <Flex align="center" h={2.75}>
              Mon
            </Flex>
            <Box h={2.75} />
            <Flex align="center" h={2.75}>
              Wed
            </Flex>
            <Box h={2.75} />
            <Flex align="center" h={2.75}>
              Fri
            </Flex>
            <Box h={2.75} />
          </Grid>

          <Box
            flex={1}
            onMouseLeave={closeCells}
            style={{
              display: "grid",
              gridTemplateRows: "repeat(7, 1fr)",
              gridTemplateColumns: "repeat(53, 1fr)",
              gridAutoFlow: "column",
              gap: "3px",
            }}
          >
            <TooltipProvider>
              {calendarDays.map((day) => (
                <ActivityCell
                  key={day.date}
                  day={day}
                  userId={userId}
                  version={version}
                  {...getCellOpenProps(day.date)}
                />
              ))}
            </TooltipProvider>
          </Box>
        </Flex>
      </ScrollStrip>

      <Flex
        align="center"
        justify="end"
        gap={3}
        textStyle="caption"
        tone="muted"
      >
        {ACTIVITY_STEPS.map((step) => (
          <Flex key={step.count} align="center" gap={1}>
            <Swatch
              paint="data"
              shape="bar"
              h={2.5}
              w={2.5}
              style={{ backgroundColor: getActivityColor(step.count, false) }}
            />
            {step.label}
          </Flex>
        ))}
      </Flex>
    </DashCard>
  );
};

export default ActivityCalendar;

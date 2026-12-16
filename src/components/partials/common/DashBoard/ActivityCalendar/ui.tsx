"use client";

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

interface ActivityData {
  date: string;
  count: number;
}

interface Props {
  data: ActivityData[];
  userId: string;
  version: string;
}

const ACTIVITY_VARS = [
  "var(--activity-0)",
  "var(--activity-1)",
  "var(--activity-2)",
  "var(--activity-3)",
  "var(--activity-4)",
] as const;

const getActivityColor = (count: number, isFuture: boolean): string => {
  if (isFuture) return "transparent";
  if (count === 0) return ACTIVITY_VARS[0];
  if (count <= 5) return ACTIVITY_VARS[1];
  if (count <= 15) return ACTIVITY_VARS[2];
  if (count <= 30) return ACTIVITY_VARS[3];
  return ACTIVITY_VARS[4];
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
        <Box
          h={2.75}
          w={2.75}
          rounded="xs"
          transition="all"
          duration={200}
          cursor={day.isFuture ? "default" : "pointer"}
          _hover={{
            scale: !day.isFuture ? 125 : undefined,
            brightness: !day.isFuture ? 125 : undefined,
          }}
          style={{
            backgroundColor: getActivityColor(day.count, day.isFuture),
          }}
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
  const { t } = useTranslation();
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

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
    }
  }, [calendarDays]);

  return (
    <DashCard gap={4}>
      <Flex align="center" justify="between">
        <Text as="p" textStyle="heading" tone="muted">
          {t("dashboard.activity.title")}
        </Text>
        <Box asChild h={6} textStyle="caption">
          <Button asChild size="sm" variant="outline">
            <NextLink
              href={`/users/${userId}/monthly-review/${lastMonthStr}?version=${version}`}
            >
              {t("monthlyReview.activityCalendar.button")}
            </NextLink>
          </Button>
        </Box>
      </Flex>

      <Box ref={scrollRef} fx="scrollbar-slim" overflowX="auto" padB="sm">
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
      </Box>

      <Flex
        align="center"
        justify="end"
        gap={1}
        textStyle="caption"
        tone="muted"
      >
        <span>Less</span>
        {[0, 5, 15, 30, 50].map((v) => (
          <Swatch
            paint="data"
            shape="bar"
            as="div"
            display="block"
            key={v}
            h={2.5}
            w={2.5}
            style={{ backgroundColor: getActivityColor(v, false) }}
          />
        ))}
        <span>More</span>
      </Flex>
    </DashCard>
  );
};

export default ActivityCalendar;

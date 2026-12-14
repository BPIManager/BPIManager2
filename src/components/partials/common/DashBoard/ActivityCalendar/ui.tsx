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
import { cn } from "@/lib/utils";
import { useSingleOpen } from "@/hooks/common/useSingleOpen";
import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Grid } from "@/components/ui/complex/layout/layout";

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
        <div
          className={cn(
            "h-2.75 w-2.75 rounded-xs transition-all duration-200",
            !day.isFuture &&
              "cursor-pointer hover:scale-125 hover:brightness-125",
            day.isFuture && "cursor-default",
          )}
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
        <TooltipContent
          side="top"
          className="flex flex-col items-stretch gap-2 p-2"
        >
          <Text wrap="nowrap" as="p" variant="strong-small">
            {day.date}: {day.count}
            {t("dashboard.activity.countUnit")}
          </Text>
          <Button asChild size="xs" variant="secondary">
            <NextLink
              href={`/users/${userId}/logs/${version}/summary/${day.date}?groupedBy=lastPlayed`}
            >
              {t("dashboard.activity.viewSummary")}
            </NextLink>
          </Button>
        </TooltipContent>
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
    <DashboardCard>
      <Inline gap="none" align="center" justify="between" marginBottom="xl">
        <Text variant="inherit" as="p" size="sm" weight="bold" color="muted">
          {t("dashboard.activity.title")}
        </Text>
        <Button asChild size="xs" variant="outline" paddingX="md">
          <NextLink
            href={`/users/${userId}/monthly-review/${lastMonthStr}?version=${version}`}
          >
            {t("monthlyReview.activityCalendar.button")}
          </NextLink>
        </Button>
      </Inline>

      <div
        ref={scrollRef}
        className="overflow-x-auto pb-2 [&::-webkit-scrollbar]:h-1 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-bpim-overlay"
      >
        <Inline style={{ minWidth: "720px" }} gap="lg" align="start">
          <Grid
            textSize="10px"
            foreground="subtle"
            style={{
              gridTemplateRows: "repeat(7, 11px)",
              gap: "3px",
              marginTop: "2px",
            }}
            gap="none"
          >
            <div className="h-2.75" />
            <Inline height="2.75" gap="none" align="center">
              Mon
            </Inline>
            <div className="h-2.75" />
            <Inline height="2.75" gap="none" align="center">
              Wed
            </Inline>
            <div className="h-2.75" />
            <Inline height="2.75" gap="none" align="center">
              Fri
            </Inline>
            <div className="h-2.75" />
          </Grid>

          <div
            className="flex-1"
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
          </div>
        </Inline>
      </div>

      <Inline asChild align="center" justify="end" gap="xs">
        <Text as="div" variant="caption" marginTop="lg">
          <span>Less</span>
          {[0, 5, 15, 30, 50].map((v) => (
            <div
              key={v}
              className="h-2.5 w-2.5 rounded-xs"
              style={{ backgroundColor: getActivityColor(v, false) }}
            />
          ))}
          <span>More</span>
        </Text>
      </Inline>
    </DashboardCard>
  );
};

export default ActivityCalendar;

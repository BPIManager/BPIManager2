"use client";

import { useState, useMemo } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import dayjs from "@/lib/dayjs";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Grid } from "@/components/ui/complex/layout/layout";

/** 月曜始まりの曜日ラベル（ロケールの短縮表記）。2024-01-01 は月曜日 */
const weekdayLabels = (locale: string) =>
  Array.from({ length: 7 }, (_, i) =>
    new Intl.DateTimeFormat(locale, {
      weekday: "narrow",
      timeZone: "UTC",
    }).format(new Date(Date.UTC(2024, 0, 1 + i))),
  );

interface CalendarPickerProps {
  activeDates: Set<string>;
  selectedDate: string | null;
  onSelect: (date: string) => void;
  initialMonth?: { year: number; month: number };
}

const CalendarPicker = ({
  activeDates,
  selectedDate,
  onSelect,
  initialMonth,
}: CalendarPickerProps) => {
  const { t, locale } = useTranslation();
  const today = dayjs();
  const todayStr = today.format("YYYY-MM-DD");

  const [view, setView] = useState(() => {
    if (initialMonth) {
      return dayjs()
        .year(initialMonth.year)
        .month(initialMonth.month)
        .startOf("month");
    }
    return today.startOf("month");
  });

  const [prevInitialMonth, setPrevInitialMonth] = useState(initialMonth);
  if (
    initialMonth &&
    (prevInitialMonth?.year !== initialMonth.year ||
      prevInitialMonth?.month !== initialMonth.month)
  ) {
    setPrevInitialMonth(initialMonth);
    setView(
      dayjs()
        .year(initialMonth.year)
        .month(initialMonth.month)
        .startOf("month"),
    );
  }

  const prevMonth = () => setView((v) => v.subtract(1, "month"));
  const nextMonth = () => setView((v) => v.add(1, "month"));

  const cells = useMemo(() => {
    const startOfMonth = view.startOf("month");
    const daysInMonth = view.daysInMonth();
    const startPad = (startOfMonth.day() + 6) % 7;

    const result: (string | null)[] = Array(startPad).fill(null);
    for (let d = 1; d <= daysInMonth; d++) {
      result.push(startOfMonth.date(d).format("YYYY-MM-DD"));
    }
    return result;
  }, [view]);

  return (
    <div className="select-none p-2">
      <Inline gap="md" align="center" justify="between" marginBottom="lg">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={prevMonth}
          aria-label={t("common.prev")}
        >
          <ChevronLeftIcon className="size-4" />
        </Button>
        <Text variant="strong-small">
          {new Intl.DateTimeFormat(locale, {
            year: "numeric",
            month: "long",
            timeZone: "UTC",
          }).format(new Date(Date.UTC(view.year(), view.month(), 1)))}
        </Text>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={nextMonth}
          aria-label={t("common.next")}
        >
          <ChevronRightIcon className="size-4" />
        </Button>
      </Inline>

      <Grid gap="micro" columns={7} marginBottom="xs">
        {weekdayLabels(locale).map((d, i) => (
          <Inline
            key={i}
            height="6"
            textSize="10px"
            textWeight="bold"
            foreground="muted"
            gap="none"
            align="center"
            justify="center"
          >
            {d}
          </Inline>
        ))}
      </Grid>

      <Grid gap="micro" columns={7}>
        {cells.map((dateStr, i) => {
          if (!dateStr) return <div key={i} />;

          const cellDate = dayjs(dateStr);
          const isToday = dateStr === todayStr;
          const isActive = activeDates.has(dateStr) && !isToday;
          const isSelected = dateStr === selectedDate;

          return (
            <Button
              variant="unstyled"
              key={dateStr}
              disabled={!isActive}
              onClick={() => onSelect(dateStr)}
              className={cn(
                "",
                isActive ? "" : "text-bpim-muted/25",
                isSelected &&
                  "bg-bpim-primary! text-white! hover:bg-bpim-primary/90!",
                isToday && "ring-1 ring-bpim-primary/50",
              )}
              position={"relative"}
              display={"flex"}
              height={"7"}
              fullWidth={true}
              align={"center"}
              justify={"center"}
              radius={"base"}
              textSize={"xs"}
              transition={"colors"}
              cursor={!isActive ? "default" : isActive ? "pointer" : undefined}
              foreground={isToday ? "primary" : isActive ? "text" : undefined}
              hoverBackground={isActive ? "overlay-base" : undefined}
              textWeight={isToday ? "bold" : undefined}
            >
              {cellDate.date()}
              {isToday && (
                <Text
                  variant="inherit"
                  as="span"
                  className="absolute bottom-0.5 left-1/2 h-0.5 w-0.5 -translate-x-1/2 rounded-full bg-bpim-primary"
                />
              )}
            </Button>
          );
        })}
      </Grid>
    </div>
  );
};

export default CalendarPicker;

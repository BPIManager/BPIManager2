"use client";

import { useState, useMemo } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import dayjs from "@/lib/dayjs";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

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
    <Box select="none" p={2}>
      <Flex mb={3} align="center" justify="between" gap={2}>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={prevMonth}
          aria-label={t("common.prev")}
        >
          <Box as={ChevronLeftIcon} size={4} />
        </Button>
        <Text fontSize="xs" fontWeight="bold" color="bpim-text">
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
          <Box as={ChevronRightIcon} size={4} />
        </Button>
      </Flex>

      <Grid mb={1} cols={7} gap={0.5}>
        {weekdayLabels(locale).map((d, i) => (
          <Flex
            key={i}
            h={6}
            align="center"
            justify="center"
            fontSize="2xs"
            fontWeight="bold"
            color="bpim-muted"
          >
            {d}
          </Flex>
        ))}
      </Grid>

      <Grid cols={7} gap={0.5}>
        {cells.map((dateStr, i) => {
          if (!dateStr) return <div key={i} />;

          const cellDate = dayjs(dateStr);
          const isToday = dateStr === todayStr;
          const isActive = activeDates.has(dateStr) && !isToday;
          const isSelected = dateStr === selectedDate;

          return (
            <Flex
              as="button"
              key={dateStr}
              disabled={!isActive}
              onClick={() => onSelect(dateStr)}
              position="relative"
              h={7}
              w="full"
              align="center"
              justify="center"
              rounded
              fontSize="xs"
              transition="colors"
              cursor={isActive ? "pointer" : "default"}
              bg={isSelected ? "bpim-primary" : undefined}
              color={
                isSelected
                  ? "white"
                  : isToday
                    ? "bpim-primary"
                    : isActive
                      ? "bpim-text"
                      : "bpim-muted/25"
              }
              fontWeight={isToday ? "bold" : undefined}
              ring={isToday ? 1 : undefined}
              ringColor={isToday ? "bpim-primary/50" : undefined}
              _hover={{
                bg: isSelected
                  ? "bpim-primary/90"
                  : isActive
                    ? "bpim-overlay"
                    : undefined,
              }}
            >
              {cellDate.date()}
              {isToday && (
                <Text
                  position="absolute"
                  bottom={0.5}
                  left="1/2"
                  h={0.5}
                  w={0.5}
                  translateX="-1/2"
                  rounded="full"
                  bg="bpim-primary"
                />
              )}
            </Flex>
          );
        })}
      </Grid>
    </Box>
  );
};

export default CalendarPicker;

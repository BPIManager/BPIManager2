import { useState } from "react";
import dayjs from "@/lib/dayjs";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { TotalBpiHero } from "@/hooks/dashboard/useTotalBpiHero";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import Box from "@/components/ui/complex/layout/box/box";
import { BpiHeroDateDelta } from "@/components/ui/complex/iidx/bpi-hero/bpi-hero-delta";
import CalendarPicker from "./CalendarPicker";

interface CompareDatePickerProps {
  compare: TotalBpiHero["compare"];
  value?: number;
}

/** 選んだ日からの差。押すと、スコアを更新した日のカレンダーを開く */
const CompareDatePicker = ({ compare, value }: CompareDatePickerProps) => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const { date, selectedDate, dates, onSelect } = compare;
  const shown = date ? dayjs(date) : null;
  const label = shown?.format("YY-MM-DD") ?? t("dashboard.hero.compareDate");

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <BpiHeroDateDelta
          title={t("dashboard.hero.pickDate")}
          label={label}
          value={value}
        />
      </PopoverTrigger>
      <Box asChild w="auto" pad="xs">
        <PopoverContent arrow>
          <CalendarPicker
            activeDates={new Set(dates)}
            selectedDate={selectedDate}
            onSelect={(d) => {
              onSelect(d === selectedDate ? null : d);
              setIsOpen(false);
            }}
            initialMonth={
              shown ? { year: shown.year(), month: shown.month() } : undefined
            }
          />
        </PopoverContent>
      </Box>
    </Popover>
  );
};

export default CompareDatePicker;

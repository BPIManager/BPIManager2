"use client";

import { useMemo, useState } from "react";
import { useAvailablePeriods } from "@/hooks/stats/useAvailablePeriods";
import { useRouter } from "next/router";
import { useTranslation } from "@/hooks/common/useTranslation";
import PeriodSelectorUI, { type PeriodGranularity } from "./ui";
import { AllPanel } from "./AllPanel";
import { MonthGrid } from "./MonthGrid";
import { PanelMessage } from "./PanelMessage";
import { YearGrid } from "./YearGrid";

interface Props {
  currentVersion: string;
  currentPeriod: string;
  onSelect: (version: string, period: string) => void;
}

const PeriodSelector = ({ currentVersion, currentPeriod, onSelect }: Props) => {
  const { t } = useTranslation();
  const router = useRouter();
  const userId = router.query.userId as string | undefined;

  const isCurrentAllMode = currentPeriod === "all";
  const isCurrentYearMode = !isCurrentAllMode && /^\d{4}$/.test(currentPeriod);

  const [granularity, setGranularity] = useState<PeriodGranularity>(
    isCurrentAllMode ? "all" : isCurrentYearMode ? "year" : "month",
  );
  const [version, setVersion] = useState(currentVersion);

  const { months: availableMonths, isLoading } = useAvailablePeriods(
    userId,
    version,
  );

  const availableSet = useMemo(
    () => new Set(availableMonths),
    [availableMonths],
  );
  const availableYears = useMemo(
    () =>
      [...new Set(availableMonths.map((m) => m.slice(0, 4)))].sort((a, b) =>
        b.localeCompare(a),
      ),
    [availableMonths],
  );

  const [calendarYear, setCalendarYear] = useState<string>(() => {
    if (isCurrentYearMode) return currentPeriod;
    return currentPeriod.slice(0, 4);
  });

  const calendarYearIdx = availableYears.indexOf(calendarYear);
  const canPrevYear = calendarYearIdx < availableYears.length - 1;
  const canNextYear = calendarYearIdx > 0;

  const panel = () => {
    if (granularity === "all")
      return (
        <AllPanel
          version={version}
          currentVersion={currentVersion}
          isCurrentAllMode={isCurrentAllMode}
          onAllClick={() => onSelect(version, "all")}
        />
      );
    if (isLoading)
      return <PanelMessage tall>{t("monthlyReview.period.loading")}</PanelMessage>;
    if (availableMonths.length === 0)
      return <PanelMessage>{t("monthlyReview.period.noData")}</PanelMessage>;

    const current = {
      version,
      currentVersion,
      currentPeriod,
      isCurrentYearMode,
    };
    return granularity === "month" ? (
      <MonthGrid
        {...current}
        calendarYear={calendarYear}
        canPrevYear={canPrevYear}
        canNextYear={canNextYear}
        onPrevYear={() =>
          canPrevYear && setCalendarYear(availableYears[calendarYearIdx + 1])
        }
        onNextYear={() =>
          canNextYear && setCalendarYear(availableYears[calendarYearIdx - 1])
        }
        availableSet={availableSet}
        onMonthClick={(month) => onSelect(version, month)}
      />
    ) : (
      <YearGrid
        {...current}
        availableYears={availableYears}
        onYearClick={(year) => onSelect(version, year)}
      />
    );
  };

  return (
    <PeriodSelectorUI
      granularity={granularity}
      onGranularityChange={setGranularity}
      version={version}
      onVersionChange={setVersion}
    >
      {panel()}
    </PeriodSelectorUI>
  );
};

export default PeriodSelector;

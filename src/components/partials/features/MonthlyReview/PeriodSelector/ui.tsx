"use client";

import { Calendar } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { IIDX_VERSIONS } from "@/constants/iidx/iidxVersions";
import { useTranslation } from "@/hooks/common/useTranslation";
import { btnActive, btnBase } from "./_shared";
import { MonthGrid } from "./MonthGrid";
import { YearGrid } from "./YearGrid";
import { AllPanel } from "./AllPanel";
import { Inline } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";
import Text from "@/components/ui/complex/typography/text";

interface Props {
  currentVersion: string;
  currentPeriod: string;
  granularity: "month" | "year" | "all";
  version: string;
  isLoading: boolean;
  isCurrentYearMode: boolean;
  isCurrentAllMode: boolean;
  onGranularityChange: (g: "month" | "year" | "all") => void;
  onVersionChange: (v: string) => void;
  onAllClick: () => void;
  calendarYear: string;
  canPrevYear: boolean;
  canNextYear: boolean;
  onPrevYear: () => void;
  onNextYear: () => void;
  availableMonths: string[];
  availableSet: Set<string>;
  onMonthClick: (monthStr: string) => void;
  availableYears: string[];
  onYearClick: (year: string) => void;
}

const PeriodSelectorUI = ({
  currentVersion,
  currentPeriod,
  granularity,
  version,
  isLoading,
  isCurrentYearMode,
  isCurrentAllMode,
  onGranularityChange,
  onVersionChange,
  onAllClick,
  calendarYear,
  canPrevYear,
  canNextYear,
  onPrevYear,
  onNextYear,
  availableMonths,
  availableSet,
  onMonthClick,
  availableYears,
  onYearClick,
}: Props) => {
  const { t } = useTranslation();
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="unstyled"
          right="4"
          top="4"
          position="fixed"
          zIndex="50"
          textSize="xs"
          backdropBlur="sm"
          transition="colors"
          hoverBackground="white-soft"
          display="flex"
          align="center"
          gap="sm"
          paddingX="lg"
          paddingY="md"
          style={{
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.12)",
            color: "rgba(255,255,255,0.6)",
          }}
          weight="bold"
        >
          <Calendar className="h-3.5 w-3.5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-72 p-4"
        style={{
          background: "rgba(14,14,22,0.97)",
          border: "1px solid rgba(255,255,255,0.12)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
        }}
      >
        <Text as="div" variant="inherit" marginBottom="xl">
          <Text
            style={{ color: "rgba(255,255,255,0.3)" }}
            as="p"
            variant="inherit"
            marginBottom="md"
            size="xs"
            weight="bold"
            tracking="display"
            transform="uppercase"
          >
            {t("monthlyReview.period.granularity")}
          </Text>
          <Inline gap="md" align="stretch">
            {(["month", "year", "all"] as const).map((g) => (
              <Button
                variant="unstyled"
                key={g}
                onClick={() => onGranularityChange(g)}
                textSize="xs"
                transition="all"
                grow
                paddingY="sm"
                style={granularity === g ? btnActive : btnBase}
                weight="bold"
              >
                {g === "month"
                  ? t("monthlyReview.period.month")
                  : g === "year"
                    ? t("monthlyReview.period.year")
                    : t("monthlyReview.period.all")}
              </Button>
            ))}
          </Inline>
        </Text>

        <Text as="div" variant="inherit" marginBottom="xl">
          <Text
            style={{ color: "rgba(255,255,255,0.3)" }}
            as="p"
            variant="inherit"
            marginBottom="md"
            size="xs"
            weight="bold"
            tracking="display"
            transform="uppercase"
          >
            {t("monthlyReview.period.version")}
          </Text>
          <Inline gap="sm" wrap align="stretch">
            {([...IIDX_VERSIONS] as string[]).map((v) => (
              <Button
                variant="unstyled"
                key={v}
                onClick={() => onVersionChange(v)}
                textSize="xs"
                transition="all"
                paddingX="md"
                paddingY="xs"
                style={version === v ? btnActive : btnBase}
                weight="bold"
              >
                {v === "INF" ? "INF" : `IIDX${v}`}
              </Button>
            ))}
          </Inline>
        </Text>

        {granularity === "all" ? (
          <AllPanel
            version={version}
            currentVersion={currentVersion}
            isCurrentAllMode={isCurrentAllMode}
            onAllClick={onAllClick}
          />
        ) : isLoading ? (
          <Inline height="24" gap="none" align="center" justify="center">
            <Text
              style={{ color: "rgba(255,255,255,0.25)" }}
              variant="inherit"
              size="xs"
            >
              {t("monthlyReview.period.loading")}
            </Text>
          </Inline>
        ) : availableMonths.length === 0 ? (
          <Inline height="16" gap="none" align="center" justify="center">
            <Text
              style={{ color: "rgba(255,255,255,0.25)" }}
              variant="inherit"
              size="xs"
            >
              {t("monthlyReview.period.noData")}
            </Text>
          </Inline>
        ) : granularity === "month" ? (
          <MonthGrid
            calendarYear={calendarYear}
            canPrevYear={canPrevYear}
            canNextYear={canNextYear}
            onPrevYear={onPrevYear}
            onNextYear={onNextYear}
            availableSet={availableSet}
            onMonthClick={onMonthClick}
            isCurrentYearMode={isCurrentYearMode}
            currentPeriod={currentPeriod}
            version={version}
            currentVersion={currentVersion}
          />
        ) : (
          <YearGrid
            availableYears={availableYears}
            onYearClick={onYearClick}
            isCurrentYearMode={isCurrentYearMode}
            currentPeriod={currentPeriod}
            version={version}
            currentVersion={currentVersion}
          />
        )}
      </PopoverContent>
    </Popover>
  );
};

export default PeriodSelectorUI;

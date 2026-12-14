import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import { btnActive, btnBase, btnDisabled } from "./_shared";
import { Inline, Grid } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";
import Text from "@/components/ui/complex/typography/text";

export const MonthGrid = ({
  calendarYear,
  canPrevYear,
  canNextYear,
  onPrevYear,
  onNextYear,
  availableSet,
  onMonthClick,
  isCurrentYearMode,
  currentPeriod,
  version,
  currentVersion,
}: {
  calendarYear: string;
  canPrevYear: boolean;
  canNextYear: boolean;
  onPrevYear: () => void;
  onNextYear: () => void;
  availableSet: Set<string>;
  onMonthClick: (monthStr: string) => void;
  isCurrentYearMode: boolean;
  currentPeriod: string;
  version: string;
  currentVersion: string;
}) => {
  const { t, tFormat } = useTranslation();
  const monthLabels = t("monthlyReview.period.monthLabels").split(",");

  return (
    <div>
      <Inline gap="none" align="center" justify="between" marginBottom="md">
        <Button
          variant="unstyled"
          onClick={onPrevYear}
          disabled={!canPrevYear}
          transition="colors"
          padding="xs"
          style={{
            color: canPrevYear
              ? "rgba(255,255,255,0.5)"
              : "rgba(255,255,255,0.15)",
          }}
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </Button>
        <Text
          style={{ color: "rgba(255,255,255,0.7)" }}
          variant="inherit"
          size="xs"
          weight="bold"
        >
          {tFormat("monthlyReview.period.yearLabel", { year: calendarYear })}
        </Text>
        <Button
          variant="unstyled"
          onClick={onNextYear}
          disabled={!canNextYear}
          transition="colors"
          padding="xs"
          style={{
            color: canNextYear
              ? "rgba(255,255,255,0.5)"
              : "rgba(255,255,255,0.15)",
          }}
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </Button>
      </Inline>

      <Grid gap="sm" columns={4}>
        {Array.from({ length: 12 }, (_, i) => {
          const m = String(i + 1).padStart(2, "0");
          const monthStr = `${calendarYear}-${m}`;
          const hasData = availableSet.has(monthStr);
          const isSelected =
            !isCurrentYearMode &&
            currentPeriod === monthStr &&
            version === currentVersion;
          return (
            <Button
              variant="unstyled"
              key={m}
              onClick={() => hasData && onMonthClick(monthStr)}
              disabled={!hasData}
              textSize="xs"
              transition="all"
              paddingY="sm"
              style={
                isSelected
                  ? {
                      ...btnActive,
                      background: "rgba(52,211,153,0.2)",
                      borderColor: "rgba(52,211,153,0.4)",
                      color: "#34d399",
                    }
                  : hasData
                    ? btnBase
                    : btnDisabled
              }
              onMouseEnter={(e) =>
                hasData &&
                !isSelected &&
                (e.currentTarget.style.background = "rgba(255,255,255,0.08)")
              }
              onMouseLeave={(e) =>
                hasData &&
                !isSelected &&
                (e.currentTarget.style.background = "transparent")
              }
              weight="bold"
            >
              {monthLabels[i]}
            </Button>
          );
        })}
      </Grid>
    </div>
  );
};

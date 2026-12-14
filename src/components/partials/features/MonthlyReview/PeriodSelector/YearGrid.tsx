import { useTranslation } from "@/hooks/common/useTranslation";
import { btnActive, btnBase } from "./_shared";
import { Inline } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";
import Text from "@/components/ui/complex/typography/text";

export const YearGrid = ({
  availableYears,
  onYearClick,
  isCurrentYearMode,
  currentPeriod,
  version,
  currentVersion,
}: {
  availableYears: string[];
  onYearClick: (year: string) => void;
  isCurrentYearMode: boolean;
  currentPeriod: string;
  version: string;
  currentVersion: string;
}) => {
  const { t, tFormat } = useTranslation();

  return (
    <div>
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
        {t("monthlyReview.period.selectYear")}
      </Text>
      <Inline gap="sm" wrap align="stretch">
        {availableYears.map((y) => {
          const isSelected =
            isCurrentYearMode &&
            currentPeriod === y &&
            version === currentVersion;
          return (
            <Button
              variant="unstyled"
              key={y}
              onClick={() => onYearClick(y)}
              textSize="xs"
              transition="all"
              paddingX="lg"
              paddingY="sm"
              style={
                isSelected
                  ? {
                      ...btnActive,
                      background: "rgba(52,211,153,0.2)",
                      borderColor: "rgba(52,211,153,0.4)",
                      color: "#34d399",
                    }
                  : btnBase
              }
              onMouseEnter={(e) =>
                !isSelected &&
                (e.currentTarget.style.background = "rgba(255,255,255,0.08)")
              }
              onMouseLeave={(e) =>
                !isSelected &&
                (e.currentTarget.style.background = "transparent")
              }
              weight="bold"
            >
              {tFormat("monthlyReview.period.yearLabel", { year: y })}
            </Button>
          );
        })}
      </Inline>
    </div>
  );
};

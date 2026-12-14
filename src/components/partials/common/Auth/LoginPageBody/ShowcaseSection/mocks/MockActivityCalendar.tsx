import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import { useTranslation } from "@/hooks/common/useTranslation";
import { ACTIVITY_MOCK, ACTIVITY_COLORS } from "../mocks";
import Text from "@/components/ui/complex/typography/text";
import { Inline } from "@/components/ui/complex/layout/layout";

export const MockActivityCalendar = () => {
  const { t } = useTranslation();
  return (
    <DashboardCard>
      <Text as="p" variant="muted-strong-small" marginBottom="xl">
        {t("login.showcase.dist.calendarTitle")}
      </Text>
      <div className="overflow-hidden">
        <div
          style={{
            display: "grid",
            gridTemplateRows: "repeat(7, 11px)",
            gridTemplateColumns: "repeat(20, 11px)",
            gridAutoFlow: "column",
            gap: "3px",
          }}
        >
          {ACTIVITY_MOCK.map((level, i) => (
            <div
              key={i}
              className="rounded-xs"
              style={{
                width: 11,
                height: 11,
                backgroundColor: ACTIVITY_COLORS[level],
              }}
            />
          ))}
        </div>
      </div>
      <Inline asChild align="center" justify="end" gap="xs">
        <Text as="div" variant="caption" marginTop="lg">
          <span>Less</span>
          {[0, 1, 2, 3, 4].map((v) => (
            <div
              key={v}
              className="h-2.5 w-2.5 rounded-xs"
              style={{ backgroundColor: ACTIVITY_COLORS[v] }}
            />
          ))}
          <span>More</span>
        </Text>
      </Inline>
    </DashboardCard>
  );
};

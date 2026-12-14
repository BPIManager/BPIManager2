import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import { getBpiColorStyle } from "@/constants/theme/bpiColor";
import { useTranslation } from "@/hooks/common/useTranslation";
import { BPM_MOCK_DATA, CHART_ANIMS } from "../mocks";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

export const MockBpmBars = () => {
  const { t } = useTranslation();
  const BPI_MIN = -15;
  const scaleMax = 60;
  const range = scaleMax - BPI_MIN;

  return (
    <DashboardCard>
      <style dangerouslySetInnerHTML={{ __html: CHART_ANIMS }} />
      <Text
        variant="inherit"
        as="h3"
        size="xs"
        weight="bold"
        color="muted"
        transform="uppercase"
        marginBottom="xl"
      >
        {t("login.showcase.weakness.bpmTitle")}
      </Text>
      <Stack gap="comfortable">
        {BPM_MOCK_DATA.map((row, i) => {
          const myColor = getBpiColorStyle(row.myBpi).bg;
          const rivalColor = getBpiColorStyle(row.rivalBpi).bg;
          const myWidth = ((row.myBpi - BPI_MIN) / range) * 100;
          const rivalWidth = ((row.rivalBpi - BPI_MIN) / range) * 100;
          return (
            <Inline key={i} gap="md" align="center">
              <Text
                width="15"
                variant="inherit"
                size="10px"
                weight="bold"
                color="muted"
                align="right"
                noShrink
              >
                {row.label}
              </Text>
              <div className="flex flex-1 flex-col gap-0.75">
                <div
                  className="h-2.25 rounded-r-sm"
                  style={{
                    width: `${myWidth}%`,
                    backgroundColor: myColor,
                    animation: `growWidth 0.5s ease-out ${i * 0.07}s both`,
                  }}
                />
                <div
                  className="h-2.25 rounded-r-sm opacity-45"
                  style={{
                    width: `${rivalWidth}%`,
                    backgroundColor: rivalColor,
                    animation: `growWidth 0.5s ease-out ${i * 0.07 + 0.03}s both`,
                  }}
                />
              </div>
              <div className="w-10 shrink-0">
                <Text
                  style={{ color: myColor }}
                  variant="inherit"
                  size="11px"
                  weight="bold"
                >
                  {row.myBpi}
                </Text>
              </div>
            </Inline>
          );
        })}
      </Stack>
    </DashboardCard>
  );
};

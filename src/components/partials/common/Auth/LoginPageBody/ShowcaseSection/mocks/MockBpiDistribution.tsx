import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import { getBpiColorStyle } from "@/constants/theme/bpiColor";
import { useTranslation } from "@/hooks/common/useTranslation";
import { BPI_DIST_MOCK, BPI_DIST_COUNTS, CHART_ANIMS } from "../mocks";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

export const MockBpiDistribution = () => {
  const { t } = useTranslation();
  const maxCount = Math.max(...BPI_DIST_COUNTS);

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
        {t("login.showcase.dist.chartTitle")}
      </Text>
      <Inline asChild align="end" justify="between">
        <div className="h-35 gap-0.75 px-1">
          {BPI_DIST_MOCK.map((item, i) => {
            const color = getBpiColorStyle(item.bpi).bg;
            const heightPct = (BPI_DIST_COUNTS[i] / maxCount) * 100;
            return (
              <Stack key={i} gap="none" align="center" grow>
                <Stack
                  position="relative"
                  height="27.5"
                  gap="none"
                  justify="end"
                  fullWidth
                >
                  <div
                    className="w-full origin-bottom rounded-t-xs"
                    style={{
                      height: `${heightPct}%`,
                      backgroundColor: color,
                      opacity: 0.85,
                      animation: `bounceGrow 0.6s ease-out ${i * 0.04}s both`,
                    }}
                  />
                </Stack>
                <Text
                  style={{ maxWidth: "100%" }}
                  variant="inherit"
                  size="7px"
                  weight="bold"
                  color="muted"
                  marginTop="xs"
                  truncate
                >
                  {item.label}
                </Text>
              </Stack>
            );
          })}
        </div>
      </Inline>
    </DashboardCard>
  );
};

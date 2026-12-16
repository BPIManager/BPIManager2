import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { getBpiColorStyle } from "@/constants/theme/bpiColor";
import { useTranslation } from "@/hooks/common/useTranslation";
import { BPI_DIST_MOCK, BPI_DIST_COUNTS, CHART_ANIMS } from "../mocks";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

export const MockBpiDistribution = () => {
  const { t } = useTranslation();
  const maxCount = Math.max(...BPI_DIST_COUNTS);

  return (
    <DashCard>
      <style dangerouslySetInnerHTML={{ __html: CHART_ANIMS }} />
      <Box asChild mb={4}>
        <CardHeader title={t("login.showcase.dist.chartTitle")} />
      </Box>
      <Flex h={35} align="end" justify="between" gap={0.75} px={1}>
        {BPI_DIST_MOCK.map((item, i) => {
          const color = getBpiColorStyle(item.bpi).bg;
          const heightPct = (BPI_DIST_COUNTS[i] / maxCount) * 100;
          return (
            <Flex key={i} flex={1} direction="col" align="center">
              <Flex
                position="relative"
                h={27.5}
                w="full"
                direction="col"
                justify="end"
              >
                <Box
                  w="full"
                  origin="bottom"
                  roundedT="xs"
                  style={{
                    height: `${heightPct}%`,
                    backgroundColor: color,
                    opacity: 0.85,
                    animation: `bounceGrow 0.6s ease-out ${i * 0.04}s both`,
                  }}
                />
              </Flex>
              <Text
                mt={1}
                truncate
                fontSize="2xs"
                fontWeight="bold"
                color="bpim-muted"
                style={{ maxWidth: "100%" }}
              >
                {item.label}
              </Text>
            </Flex>
          );
        })}
      </Flex>
    </DashCard>
  );
};

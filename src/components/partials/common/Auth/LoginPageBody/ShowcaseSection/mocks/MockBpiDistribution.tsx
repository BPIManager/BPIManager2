import GrowBar from "@/components/ui/complex/data/grow-bar/grow-bar";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { getBpiColorStyle } from "@/constants/theme/bpiColor";
import { useTranslation } from "@/hooks/common/useTranslation";
import { BPI_DIST_MOCK, BPI_DIST_COUNTS, CHART_ANIMS } from "../mocks";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

export const MockBpiDistribution = () => {
  const { t } = useTranslation();
  const maxCount = Math.max(...BPI_DIST_COUNTS);

  return (
    <DashCard gap={4}>
      <style dangerouslySetInnerHTML={{ __html: CHART_ANIMS }} />
      <CardHeader title={t("login.showcase.dist.chartTitle")} />
      <Flex h={35} align="end" justify="between" gap={0.5} padX="xs">
        {BPI_DIST_MOCK.map((item, i) => {
          const color = getBpiColorStyle(item.bpi).bg;
          const heightPct = (BPI_DIST_COUNTS[i] / maxCount) * 100;
          return (
            <Flex gap={1} key={i} flex={1} direction="col" align="center">
              <Flex
                position="relative"
                h={27.5}
                w="full"
                direction="col"
                justify="end"
              >
                <GrowBar
                  height={`${heightPct}%`}
                  color={color}
                  delay={`${i * 0.04}s`}
                />
              </Flex>
              <Text
                truncate
                textStyle="label"
                tone="muted"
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

import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { getBpiColorStyle } from "@/constants/theme/bpiColor";
import { useTranslation } from "@/hooks/common/useTranslation";
import { BPM_MOCK_DATA, CHART_ANIMS } from "../mocks";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

export const MockBpmBars = () => {
  const { t } = useTranslation();
  const BPI_MIN = -15;
  const scaleMax = 60;
  const range = scaleMax - BPI_MIN;

  return (
    <DashCard>
      <style dangerouslySetInnerHTML={{ __html: CHART_ANIMS }} />
      <Box asChild mb={4}>
        <CardHeader title={t("login.showcase.weakness.bpmTitle")} />
      </Box>
      <Flex direction="col" gap={2.5}>
        {BPM_MOCK_DATA.map((row, i) => {
          const myColor = getBpiColorStyle(row.myBpi).bg;
          const rivalColor = getBpiColorStyle(row.rivalBpi).bg;
          const myWidth = ((row.myBpi - BPI_MIN) / range) * 100;
          const rivalWidth = ((row.rivalBpi - BPI_MIN) / range) * 100;
          return (
            <Flex key={i} align="center" gap={2}>
              <Text
                w={15}
                shrink={0}
                textAlign="right"
                fontSize="2xs"
                fontWeight="bold"
                color="bpim-muted"
              >
                {row.label}
              </Text>
              <Flex flex={1} direction="col" gap={0.75}>
                <Box
                  h={2.25}
                  roundedR="sm"
                  style={{
                    width: `${myWidth}%`,
                    backgroundColor: myColor,
                    animation: `growWidth 0.5s ease-out ${i * 0.07}s both`,
                  }}
                />
                <Box
                  h={2.25}
                  roundedR="sm"
                  opacity={45}
                  style={{
                    width: `${rivalWidth}%`,
                    backgroundColor: rivalColor,
                    animation: `growWidth 0.5s ease-out ${i * 0.07 + 0.03}s both`,
                  }}
                />
              </Flex>
              <Box w={10} shrink={0}>
                <Text
                  fontSize="xs"
                  fontWeight="bold"
                  style={{ color: myColor }}
                >
                  {row.myBpi}
                </Text>
              </Box>
            </Flex>
          );
        })}
      </Flex>
    </DashCard>
  );
};

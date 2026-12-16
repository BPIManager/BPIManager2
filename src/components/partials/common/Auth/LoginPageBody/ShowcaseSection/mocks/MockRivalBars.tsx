import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { useTranslation } from "@/hooks/common/useTranslation";
import { RIVAL_ROWS } from "../mocks";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Text from "@/components/ui/complex/layout/box/text";

export const MockRivalBars = () => {
  const { t } = useTranslation();
  return (
    <DashCard gap={4}>
      <Box asChild>
        <CardHeader
          title={t("login.showcase.rivals.chartTitle")}
          actions={
            <>
              <Flex align="center" gap={3} textStyle="caption">
                <Flex align="center" gap={1}>
                  <Swatch paint="primary" shape="bar" h={2} w={2} />
                  <Text tone="primary">WIN</Text>
                </Flex>
                <Flex align="center" gap={1}>
                  <Swatch paint="track" shape="bar" h={2} w={2} />
                  <Text tone="muted">DRAW</Text>
                </Flex>
                <Flex align="center" gap={1}>
                  <Swatch paint="danger" shape="bar" h={2} w={2} />
                  <Text tone="danger">LOSE</Text>
                </Flex>
              </Flex>
            </>
          }
        />
      </Box>
      <Flex direction="col" gap={4}>
        {RIVAL_ROWS.map((r, idx) => {
          const winRate = (r.win / r.total) * 100;
          const drawRate = (r.draw / r.total) * 100;
          const loseRate = (r.lose / r.total) * 100;
          return (
            <Flex key={idx} direction="col" gap={1}>
              <Flex align="center" justify="between">
                <Text textStyle="bodyStrong" tone="default">
                  {r.name}
                </Text>
                <Text textStyle="caption" tone="muted">
                  {r.total}
                  {t("login.showcase.rivals.compareUnit")}
                </Text>
              </Flex>
              <Swatch
                paint="track"
                shape="bar"
                position="relative"
                h={4.5}
                w="full"
                overflow="hidden"
              >
                <Flex h="full" w="full">
                  <Swatch
                    paint="primary"
                    shape="square"
                    position="relative"
                    h="full"
                    style={{ width: `${winRate}%` }}
                  >
                    {winRate > 10 && (
                      <Flex h="full" align="center" justify="center">
                        <Text textStyle="label" tone="onAccent">
                          {r.win}
                        </Text>
                      </Flex>
                    )}
                  </Swatch>
                  <Swatch
                    paint="track"
                    shape="square"
                    position="relative"
                    h="full"
                    style={{ width: `${drawRate}%` }}
                  />
                  <Swatch
                    paint="danger"
                    shape="square"
                    position="relative"
                    h="full"
                    flex={1}
                    style={{ width: `${loseRate}%` }}
                  >
                    {loseRate > 10 && (
                      <Flex h="full" align="center" justify="center">
                        <Text textStyle="label" tone="onAccent">
                          {r.lose}
                        </Text>
                      </Flex>
                    )}
                  </Swatch>
                </Flex>
              </Swatch>
            </Flex>
          );
        })}
      </Flex>
    </DashCard>
  );
};

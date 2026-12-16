import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { useTranslation } from "@/hooks/common/useTranslation";
import { RIVAL_ROWS } from "../mocks";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

export const MockRivalBars = () => {
  const { t } = useTranslation();
  return (
    <DashCard>
      <Box asChild mb={4}>
        <CardHeader
          title={t("login.showcase.rivals.chartTitle")}
          actions={
            <>
              <Flex align="center" gap={3} fontSize="2xs">
                <Flex align="center" gap={1}>
                  <Box h={2} w={2} rounded="sm" bg="bpim-primary" />
                  <Text color="bpim-primary">WIN</Text>
                </Flex>
                <Flex align="center" gap={1}>
                  <Box h={2} w={2} rounded="sm" bg="bpim-overlay" />
                  <Text color="bpim-muted">DRAW</Text>
                </Flex>
                <Flex align="center" gap={1}>
                  <Box h={2} w={2} rounded="sm" bg="bpim-danger" />
                  <Text color="bpim-danger">LOSE</Text>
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
                <Text fontSize="xs" fontWeight="bold" color="bpim-text">
                  {r.name}
                </Text>
                <Text fontSize="2xs" color="bpim-muted">
                  {r.total}
                  {t("login.showcase.rivals.compareUnit")}
                </Text>
              </Flex>
              <Box
                position="relative"
                h={4.5}
                w="full"
                overflow="hidden"
                rounded="sm"
                bg="bpim-surface-2/60"
              >
                <Flex h="full" w="full">
                  <Box
                    position="relative"
                    h="full"
                    bg="bpim-primary"
                    style={{ width: `${winRate}%` }}
                  >
                    {winRate > 10 && (
                      <Flex h="full" align="center" justify="center">
                        <Text fontSize="2xs" fontWeight="bold" color="white">
                          {r.win}
                        </Text>
                      </Flex>
                    )}
                  </Box>
                  <Box
                    position="relative"
                    h="full"
                    bg="bpim-overlay"
                    style={{ width: `${drawRate}%` }}
                  />
                  <Box
                    position="relative"
                    h="full"
                    flex={1}
                    bg="bpim-danger"
                    style={{ width: `${loseRate}%` }}
                  >
                    {loseRate > 10 && (
                      <Flex h="full" align="center" justify="center">
                        <Text fontSize="2xs" fontWeight="bold" color="white">
                          {r.lose}
                        </Text>
                      </Flex>
                    )}
                  </Box>
                </Flex>
              </Box>
            </Flex>
          );
        })}
      </Flex>
    </DashCard>
  );
};

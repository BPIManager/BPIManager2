import { RADAR_COLORS } from "@/constants/iidx/radars";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { RivalDiffPoint } from "@/hooks/social/useRivalAnalysis";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

const DiffRankingList = ({
  title,
  items,
  isWin,
}: {
  title: string;
  items: RivalDiffPoint[];
  isWin: boolean;
}) => {
  const { t } = useTranslation();
  const maxDiff = Math.max(...items.map((i) => i.diff), 1);
  return (
    <Flex asChild direction="col" gap={4}>
      <DashCard>
        <CardHeader title={title} />
        {items.length === 0 ? (
          <Text as="p" textAlign="center" fontSize="xs" color="bpim-muted">
            {t("rivals.analysis.noSongs")}
          </Text>
        ) : (
          <Flex direction="col" gap={1.5}>
            {items.map((item, i) => {
              const pct = Math.min(100, (item.diff / maxDiff) * 100);
              const color = isWin ? "#4ade80" : "#ef4444";
              return (
                <Flex key={i} align="center" gap={2}>
                  <Text
                    w={4}
                    shrink={0}
                    textAlign="right"
                    fontSize="2xs"
                    fontWeight="bold"
                    color="bpim-muted"
                  >
                    {i + 1}
                  </Text>
                  <Flex minW={0} flex={1} direction="col" gap={0.5}>
                    <Flex align="center" justify="between" gap={2}>
                      <Flex minW={0} direction="col">
                        <Text
                          truncate
                          fontSize="xs"
                          fontWeight="bold"
                          color="bpim-text"
                        >
                          {item.title}
                        </Text>
                        <Text fontSize="2xs" color="bpim-muted">
                          {item.difficulty}
                          {item.radarCategory && (
                            <Text
                              ml={1}
                              style={{
                                color: RADAR_COLORS[item.radarCategory],
                              }}
                            >
                              {item.radarCategory}
                            </Text>
                          )}
                        </Text>
                      </Flex>
                      <Flex
                        shrink={0}
                        direction="col"
                        align="end"
                        fontFamily="mono"
                        fontSize="2xs"
                      >
                        <Text fontWeight="black" style={{ color }}>
                          {isWin ? "+" : "-"}
                          {item.diff.toFixed(1)}
                        </Text>
                        <Text color="bpim-muted">
                          {item.myBpi.toFixed(1)} / {item.rivalBpi.toFixed(1)}
                        </Text>
                      </Flex>
                    </Flex>
                    <Flex
                      h={1.5}
                      w="full"
                      overflow="hidden"
                      rounded="full"
                      bg="bpim-surface-2"
                    >
                      <Box
                        h="full"
                        rounded="full"
                        transition="all"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: color,
                          opacity: 0.8,
                        }}
                      />
                    </Flex>
                  </Flex>
                </Flex>
              );
            })}
          </Flex>
        )}
      </DashCard>
    </Flex>
  );
};

export default DiffRankingList;

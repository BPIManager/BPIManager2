import {
  getBpiBarColor,
  type ArenaSongPoint,
} from "@/hooks/metrics/useArenaAnalysis";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

const BpiRankingList = ({
  title,
  songs,
  maxAbsBpi,
  reverse = false,
}: {
  title: string;
  songs: ArenaSongPoint[];
  maxAbsBpi: number;
  reverse?: boolean;
}) => (
  <Flex asChild direction="col" gap={4}>
    <DashCard>
      <CardHeader title={title} />
      <Flex direction="col" gap={1.5}>
        {songs.map((song, i) => {
          const pct = Math.min(100, (Math.abs(song.bpi) / maxAbsBpi) * 100);
          return (
            <Flex key={i} align="center" gap={2}>
              {!reverse && (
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
              )}
              <Flex minW={0} flex={1} direction="col" gap={0.5}>
                <Flex align="center" justify="between" gap={2}>
                  <Text
                    truncate
                    fontSize="xs"
                    fontWeight="bold"
                    color="bpim-text"
                  >
                    {song.title}
                  </Text>
                  <Text
                    shrink={0}
                    fontFamily="mono"
                    fontSize="xs"
                    fontWeight="black"
                    style={{
                      color: reverse ? "#64748b" : getBpiBarColor(song.bpi),
                    }}
                  >
                    {song.bpi.toFixed(1)}
                  </Text>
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
                    ml={reverse ? "auto" : undefined}
                    bg={reverse ? "slate-500" : undefined}
                    style={{
                      width: `${pct}%`,
                      ...(reverse
                        ? {}
                        : { backgroundColor: getBpiBarColor(song.bpi) }),
                    }}
                  />
                </Flex>
              </Flex>
            </Flex>
          );
        })}
      </Flex>
    </DashCard>
  </Flex>
);

export default BpiRankingList;

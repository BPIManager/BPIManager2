import type { BatchDetailItem } from "@/types/logs/batchDetail";
import { ChevronRight } from "lucide-react";
import { clickableProps } from "@/utils/common/clickableProps";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

interface RankItemProps {
  item: BatchDetailItem;
  /** true: 勝敗・追い抜き済みかに関わらず全差分を表示。false: このバッチで新たに追い抜いたものだけ表示 */
  showAllDiffs: boolean;
  onClick: () => void;
}

const VersionOvertakeRankItem = ({
  item,
  showAllDiffs,
  onClick,
}: RankItemProps) => {
  const { current, previous, versionOvertaken = [] } = item;

  const scoreDiff = current.exScore - (previous?.exScore || 0);
  const rows = showAllDiffs
    ? versionOvertaken
    : versionOvertaken.filter((v) => v.isNewOvertake);

  if (rows.length === 0) return null;

  const isNew = !previous;
  const sortedRows = rows
    .slice()
    .sort((a, b) => Number(a.targetVersion) - Number(b.targetVersion));

  return (
    <Flex
      {...clickableProps(onClick)}
      w="full"
      p={4}
      cursor="pointer"
      transition="colors"
      direction="col"
      gap={3}
      group
      _hover={{ bg: "bpim-overlay/50" }}
    >
      <Flex align="center" justify="between" w="full">
        <Flex direction="col" align="start" gap={1} flex={1} minW={0}>
          <Text
            fontSize="sm"
            fontWeight="bold"
            color="bpim-text"
            truncate
            w="full"
          >
            {item.title}
          </Text>
          <Flex align="center" gap={2}>
            <Text
              px={1}
              fontSize="2xs"
              fontWeight="bold"
              bg="bpim-overlay/60"
              color="bpim-muted"
              rounded="sm"
            >
              {String(item.difficulty || "").slice(0, 1)}
            </Text>
            <Text
              fontSize="2xs"
              color="bpim-subtle"
              fontWeight="bold"
              fontFamily="mono"
            >
              ☆{item.level}
            </Text>
            {isNew && (
              <Text
                px={1}
                fontSize="2xs"
                fontWeight="bold"
                bg="purple-600"
                color="white"
                rounded="sm"
                leading="tight"
              >
                NEW
              </Text>
            )}
          </Flex>
        </Flex>

        <Grid cols={2} align="center" gapX={4} gapY={0.5} shrink={0}>
          <Flex
            align="center"
            gap={1.5}
            fontSize="xs"
            color="bpim-muted"
            fontFamily="mono"
            justify="end"
          >
            <Text fontWeight="bold">{previous?.exScore || 0}</Text>
            <Box as={ChevronRight} w={3} h={3} />
            <Text fontWeight="black" color="bpim-text" fontSize="base">
              {current.exScore}
            </Text>
          </Flex>
          <Flex
            minW={12.5}
            align="center"
            justify="center"
            rounded="sm"
            bg="bpim-primary"
            px={2}
            fontSize="xs"
            fontWeight="bold"
            color="bpim-text"
          >
            +{scoreDiff}
          </Flex>
        </Grid>
      </Flex>

      <Flex
        direction="col"
        gap={1}
        pl={3}
        py={2}
        borderL={2}
        borderColor="yellow-600/50"
        bg="yellow-950/10"
        roundedR="sm"
      >
        {sortedRows.map((v) => (
          <Flex key={v.targetVersion} align="center" justify="between" pr={2}>
            <Text fontSize="xs" fontWeight="bold" color="bpim-text">
              {v.targetVersionLabel}
            </Text>
            <Flex align="center" gap={3} fontFamily="mono">
              <Text fontSize="xs" color="bpim-muted">
                {v.targetScore}
              </Text>
              <Box
                fontSize="xs"
                fontWeight="bold"
                minW={10}
                textAlign="right"
                color={
                  v.diff > 0
                    ? "yellow-400"
                    : v.diff < 0
                      ? "bpim-danger"
                      : "bpim-muted"
                }
              >
                {v.diff > 0 && (
                  <Text fontSize="2xs" mr={0.5} opacity={80}>
                    +
                  </Text>
                )}
                {v.diff}
              </Box>
            </Flex>
          </Flex>
        ))}
      </Flex>
    </Flex>
  );
};

export default VersionOvertakeRankItem;

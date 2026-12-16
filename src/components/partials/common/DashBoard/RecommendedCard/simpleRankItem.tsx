"use client";

import { Badge } from "@/components/ui/badge";
import { getLampClass } from "@/components/partials/common/Table/ui";
import { DIFF_COLORS as diffColors } from "@/constants/theme/difficultyColors";
import { RecommendedItem } from "@/types/stats/recommended";
import { clickableProps } from "@/utils/common/clickableProps";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

interface SimpleRankItemProps {
  item: RecommendedItem;
  rank: number;
  onClick: () => void;
}

const SimpleRankItem = ({ item, rank, onClick }: SimpleRankItemProps) => {
  const lampClass = getLampClass(item.clearState);

  const difficultyBg = diffColors[item.difficulty] || "bg-bpim-surface-2";

  return (
    <Flex
      {...clickableProps(onClick)}
      group
      position="relative"
      align="center"
      justify="between"
      gap={3}
      pad="md"
      padL="lg"
      transition="colors"
      duration={200}
      borderB
      borderColor="bpim-border"
      cursor="pointer"
      _hover={{ bg: "bpim-overlay/50" }}
    >
      <Box
        position="absolute"
        insetY={0}
        left={0}
        w={1}
        z={10}
        className={lampClass}
      />

      <Flex flex={1} align="center" gap={3} minW={0}>
        <Box w={4} shrink={0}>
          <Text
            textStyle="label"
            numeric
            tone="subtle"
            display="block"
            textAlign="center"
          >
            {rank}
          </Text>
        </Box>

        <Flex direction="col" gap={0.5} minW={0}>
          <Text truncate textStyle="heading" tone="default">
            {item.title}
          </Text>
          <Flex align="center" gap={1.5}>
            <Flex
              asChild
              h={3.5}
              padX="xs"
              textStyle="caption"
              tone="onAccent"
              borderStyle="none"
              rounded="sm"
              align="center"
            >
              <Badge className={difficultyBg}>
                {String(item.difficulty || "")
                  .charAt(0)
                  .toUpperCase()}
              </Badge>
            </Flex>
            <Text textStyle="label" tone="muted">
              ☆{item.difficultyLevel}
            </Text>
          </Flex>
        </Flex>
      </Flex>

      <Flex shrink={0} align="center" gap={4} numeric>
        <Flex direction="col" align="end" gap={0}>
          <Text textStyle="label" tone="subtle">
            EX
          </Text>
          <Text textStyle="heading" tone="default">
            {item.current.exScore}
          </Text>
        </Flex>
        <Flex direction="col" align="end" gap={0}>
          <Text textStyle="label" tone="subtle">
            BPI
          </Text>
          <Text textStyle="heading" tone="primary">
            {(item.current.bpi ?? -15).toFixed(2)}
          </Text>
        </Flex>
      </Flex>
    </Flex>
  );
};

export default SimpleRankItem;

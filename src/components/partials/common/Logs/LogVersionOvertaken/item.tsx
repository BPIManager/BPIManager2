import type { BatchDetailItem } from "@/types/logs/batchDetail";
import { ChevronRight } from "lucide-react";
import { clickableProps } from "@/utils/common/clickableProps";
import { Badge } from "@/components/ui/badge";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Surface from "@/components/ui/complex/layout/surface/surface";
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
    <Surface
      {...clickableProps(onClick)}
      variant="ghost"
      interactive
      shape="square"
      display="flex"
      w="full"
      pad="lg"
      cursor="pointer"
      direction="col"
      gap={3}
      group
    >
      <Flex align="center" justify="between" w="full">
        <Flex direction="col" align="start" gap={1} flex={1} minW={0}>
          <Text textStyle="heading" tone="default" truncate w="full">
            {item.title}
          </Text>
          <Flex align="center" gap={2}>
            <Surface
              as="span"
              variant="tint"
              padding="xs"
              textStyle="label"
              tone="muted"
            >
              {String(item.difficulty || "").slice(0, 1)}
            </Surface>
            <Text textStyle="label" numeric tone="subtle">
              ☆{item.level}
            </Text>
            {isNew && <Badge size="sm">NEW</Badge>}
          </Flex>
        </Flex>

        <Grid cols={2} align="center" gapX={4} gapY={0.5} shrink={0}>
          <Flex
            align="center"
            gap={1.5}
            textStyle="body"
            numeric
            tone="muted"
            justify="end"
          >
            <Text textStyle="strong">{previous?.exScore || 0}</Text>
            <Box as={ChevronRight} w={3} h={3} />
            <Text textStyle="title" tone="default">
              {current.exScore}
            </Text>
          </Flex>
          <Box asChild minW={12.5}>
            <Badge>+{scoreDiff}</Badge>
          </Box>
        </Grid>
      </Flex>

      <Surface
        variant="callout"
        display="flex"
        direction="col"
        gap={1}
        padL="md"
        padY="sm"
      >
        {sortedRows.map((v) => (
          <Flex
            key={v.targetVersion}
            align="center"
            justify="between"
            padR="sm"
          >
            <Text textStyle="bodyStrong" tone="default">
              {v.targetVersionLabel}
            </Text>
            <Flex align="center" gap={3} numeric>
              <Text textStyle="body" tone="muted">
                {v.targetScore}
              </Text>
              <Box
                textStyle="bodyStrong"
                tone={v.diff > 0 ? "warning" : v.diff < 0 ? "danger" : "muted"}
                minW={10}
                textAlign="right"
              >
                {v.diff > 0 && (
                  <Text textStyle="caption" mr={0.5} dim="light">
                    +
                  </Text>
                )}
                {v.diff}
              </Box>
            </Flex>
          </Flex>
        ))}
      </Surface>
    </Surface>
  );
};

export default VersionOvertakeRankItem;

import type { BatchDetailItem } from "@/types/logs/batchDetail";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { clickableProps } from "@/utils/common/clickableProps";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline, Grid } from "@/components/ui/complex/layout/layout";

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
    <Stack
      {...clickableProps(onClick)}
      cursor="pointer"
      hoverBackground="overlay-muted"
      transition="colors"
      group
      gap="lg"
      fullWidth
      padding="xl"
    >
      <Inline gap="none" align="center" justify="between" fullWidth>
        <Stack gap="xs" align="start" grow minWidth="0">
          <Text width="full" variant="strong" truncate>
            {item.title}
          </Text>
          <Inline gap="md" align="center">
            <Text
              paddingX="xs"
              className="bg-bpim-overlay/60 rounded-sm"
              variant="inherit"
              size="9px"
              weight="bold"
              color="muted"
              transform="uppercase"
            >
              {String(item.difficulty || "").slice(0, 1)}
            </Text>
            <Text
              variant="inherit"
              size="10px"
              weight="bold"
              color="subtle"
              family="mono"
            >
              ☆{item.level}
            </Text>
            {isNew && (
              <Text
                paddingX="xs"
                className="bg-purple-600 rounded-sm"
                variant="inherit"
                size="8px"
                weight="bold"
                color="white"
                leading="tight"
              >
                NEW
              </Text>
            )}
          </Inline>
        </Stack>

        <Grid gapX="xl" gapY="micro" align="center" columns={2} noShrink>
          <Inline asChild align="center" gap="sm" justify="end">
            <Text as="div" variant="supporting" family="mono">
              <Text variant="inherit" weight="bold">
                {previous?.exScore || 0}
              </Text>
              <ChevronRight className="w-3 h-3" />
              <Text variant="inherit" size="base" weight="black" color="text">
                {current.exScore}
              </Text>
            </Text>
          </Inline>
          <Inline
            asChild
            align="center"
            justify="center"
            radius="sm"
            paddingX="md"
          >
            <Text
              className="min-w-12.5 bg-bpim-primary"
              as="div"
              variant="strong-small"
            >
              +{scoreDiff}
            </Text>
          </Inline>
        </Grid>
      </Inline>

      <Stack
        paddingLeft="lg"
        borderColor="yellow-soft"
        background="yellow-soft"
        borderStartWidth={2}
        radiusEnd="sm"
        gap="xs"
        paddingY="md"
      >
        {sortedRows.map((v) => (
          <Inline
            key={v.targetVersion}
            paddingRight="md"
            gap="none"
            align="center"
            justify="between"
          >
            <Text variant="strong-small">{v.targetVersionLabel}</Text>
            <Inline textFamily="mono" gap="lg" align="center">
              <Text variant="supporting">{v.targetScore}</Text>
              <div
                className={cn(
                  "text-xs font-bold min-w-10 text-right",
                  v.diff > 0
                    ? "text-yellow-400"
                    : v.diff < 0
                      ? "text-bpim-danger"
                      : "text-bpim-muted",
                )}
              >
                {v.diff > 0 && (
                  <Text
                    opacity={80}
                    variant="inherit"
                    size="10px"
                    marginEnd="micro"
                  >
                    +
                  </Text>
                )}
                {v.diff}
              </div>
            </Inline>
          </Inline>
        ))}
      </Stack>
    </Stack>
  );
};

export default VersionOvertakeRankItem;

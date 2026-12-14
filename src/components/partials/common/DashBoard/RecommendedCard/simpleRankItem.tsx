"use client";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { getLampClass } from "@/components/partials/common/Table/ui";
import { DIFF_COLORS as diffColors } from "@/constants/theme/difficultyColors";
import { RecommendedItem } from "@/types/stats/recommended";
import { clickableProps } from "@/utils/common/clickableProps";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

interface SimpleRankItemProps {
  item: RecommendedItem;
  rank: number;
  onClick: () => void;
}

const SimpleRankItem = ({ item, rank, onClick }: SimpleRankItemProps) => {
  const lampClass = getLampClass(item.clearState);
  const isFullCombo = item.clearState === "FULLCOMBO CLEAR";

  const difficultyBg = diffColors[item.difficulty] || "bg-bpim-surface-2";

  return (
    <div
      {...clickableProps(onClick)}
      className={cn(
        "group relative flex items-center justify-between gap-3 p-3 pl-4 transition-colors duration-200",
        "border-b border-bpim-border cursor-pointer hover:bg-bpim-overlay/50",
      )}
    >
      <div
        className={cn(
          "absolute inset-y-0 left-0 w-1 z-10",
          isFullCombo
            ? "bg-gradient-to-b from-yellow-300 to-yellow-500"
            : lampClass,
        )}
      />

      <Inline gap="lg" align="center" grow minWidth="0">
        <div className="w-4 shrink-0">
          <Text
            variant="inherit"
            size="10px"
            weight="bold"
            color="subtle"
            align="center"
            family="mono"
            display="block"
          >
            {rank}
          </Text>
        </div>

        <Stack gap="micro" minWidth="0">
          <Text variant="strong" tracking="tight" truncate>
            {item.title}
          </Text>
          <Inline gap="sm" align="center">
            <Badge
              className={cn(
                "h-3.5 px-1 text-[9px] border-none rounded-sm text-white flex items-center",
                difficultyBg,
              )}
            >
              {String(item.difficulty || "")
                .charAt(0)
                .toUpperCase()}
            </Badge>
            <Text variant="inherit" size="10px" weight="bold" color="muted">
              ☆{item.difficultyLevel}
            </Text>
          </Inline>
        </Stack>
      </Inline>

      <Inline textFamily="mono" gap="xl" align="center" noShrink>
        <Stack gap="none" align="end">
          <Text
            variant="inherit"
            size="9px"
            weight="bold"
            color="subtle"
            leading="none"
          >
            EX
          </Text>
          <Text variant="strong" leading="tight">
            {item.current.exScore}
          </Text>
        </Stack>
        <Stack gap="none" align="end">
          <Text
            variant="inherit"
            size="9px"
            weight="bold"
            color="subtle"
            leading="none"
          >
            BPI
          </Text>
          <Text
            variant="inherit"
            size="sm"
            weight="bold"
            color="primary"
            leading="tight"
          >
            {(item.current.bpi ?? -15).toFixed(2)}
          </Text>
        </Stack>
      </Inline>
    </div>
  );
};

export default SimpleRankItem;

"use client";

import { useState } from "react";
import { AAATableItem, GoalType, CardDisplay } from "@/types/metrics/aaa";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import AAATableTooltip from "./tooltip";
import { clickableProps } from "@/utils/common/clickableProps";
import AaaTile, {
  type AaaTileStep,
} from "@/components/ui/complex/iidx/aaa-tile/aaa-tile";
import Box from "@/components/ui/complex/layout/box/box";
import { useTranslation } from "@/hooks/common/useTranslation";

const AAAGridItem = ({
  item,
  goal,
  cardDisplay,
}: {
  item: AAATableItem;
  goal: GoalType;
  cardDisplay: CardDisplay;
}) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  const target =
    goal === "custom"
      ? (item.targets.custom ?? item.targets.aaa)
      : item.targets[goal];
  const userBpi = item.user.bpi;
  const targetBpi = target.targetBpi;
  const bpiGap = userBpi - targetBpi;
  const isHighBpi = userBpi >= 100;

  const step = ((): AaaTileStep => {
    if (item.user.exScore <= 0) return "none";
    if (isHighBpi) return "top";
    if (bpiGap < -10) return "far";
    if (bpiGap < -5) return "behind";
    if (bpiGap < -0.001) return "near";
    if (bpiGap <= 5) return "even";
    if (bpiGap <= 10) return "ahead";
    return "wellAhead";
  })();
  const signed = (v: number, digits: number) =>
    `${v > 0 ? "+" : ""}${v.toFixed(digits)}`;
  const gapText = (() => {
    if (item.user.exScore <= 0) return undefined;
    return cardDisplay === "bpi" ? signed(bpiGap, 2) : signed(target.diff, 0);
  })();
  const diffChar = item.difficulty.slice(0, 1).toUpperCase();

  return (
    <TooltipProvider>
      <Tooltip open={open} onOpenChange={setOpen} delayDuration={0}>
        <TooltipTrigger asChild>
          <AaaTile
            {...clickableProps((e) => {
              e.stopPropagation();
              setOpen(!open);
            })}
            step={step}
            active={open}
            title={item.title}
            difficulty={diffChar}
            gap={gapText}
            target={{
              label: t("aaa.filter.goal"),
              value:
                cardDisplay === "bpi" ? targetBpi.toFixed(2) : target.exScore,
            }}
            mine={{
              label: t("common.you"),
              value:
                item.user.exScore > 0
                  ? cardDisplay === "bpi"
                    ? userBpi.toFixed(2)
                    : item.user.exScore
                  : "-",
            }}
          />
        </TooltipTrigger>

        <Box asChild pad="md">
          <TooltipContent side="top">
            <AAATableTooltip item={item} />
          </TooltipContent>
        </Box>
      </Tooltip>
    </TooltipProvider>
  );
};

export default AAAGridItem;

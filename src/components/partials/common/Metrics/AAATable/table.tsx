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
import { cn } from "@/lib/utils";
import { clickableProps } from "@/utils/common/clickableProps";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

const AAAGridItem = ({
  item,
  goal,
  cardDisplay,
}: {
  item: AAATableItem;
  goal: GoalType;
  cardDisplay: CardDisplay;
}) => {
  const [open, setOpen] = useState(false);

  const target =
    goal === "custom"
      ? (item.targets.custom ?? item.targets.aaa)
      : item.targets[goal];
  const userBpi = item.user.bpi;
  const targetBpi = target.targetBpi;
  const bpiGap = userBpi - targetBpi;
  const isHighBpi = userBpi >= 100;

  const getBgColor = (gap: number, high: boolean) => {
    if (high) return "bg-[#003567]";
    if (gap < -10) return "bg-[#FF3131]";
    if (gap < -5) return "bg-[#FF8C8C]";
    if (gap < -0.001) return "bg-[#FFE999]";
    if (gap <= 5) return "bg-[#EAEFF9]";
    if (gap <= 10) return "bg-[#6C9BD2]";
    return "bg-[#187FC4]";
  };

  const bgColorClass =
    item.user.exScore > 0 ? getBgColor(bpiGap, isHighBpi) : "bg-bpim-surface-2";

  const useWhiteText = isHighBpi || bpiGap > 5 || item.user.exScore === 0;
  const diffChar = item.difficulty.slice(0, 1).toUpperCase();

  return (
    <TooltipProvider>
      <Tooltip open={open} onOpenChange={setOpen} delayDuration={0}>
        <TooltipTrigger asChild>
          <div
            {...clickableProps((e) => {
              e.stopPropagation();
              setOpen(!open);
            })}
            className={cn(
              "group relative flex cursor-help flex-col gap-2 rounded-md p-3 transition-all duration-150 ease-out border select-none",
              bgColorClass,
              useWhiteText ? "text-bpim-text" : "text-slate-950",
              open
                ? "border-white scale-105 z-10 shadow-2xl"
                : "border-bpim-border hover:scale-[1.04] hover:shadow-xl",
            )}
            style={{ touchAction: "manipulation" }}
          >
            <Text
              variant="inherit"
              as="h5"
              size="11px"
              weight="black"
              leading="none"
              tracking="tight"
              truncate
            >
              {item.title}{" "}
              <Text opacity={60} variant="inherit" family="mono">
                [{diffChar}]
              </Text>
            </Text>

            <Inline gap="none" align="end" justify="between">
              <Stack gap="none">
                <Text
                  opacity={60}
                  variant="inherit"
                  size="8px"
                  weight="black"
                  leading="none"
                  tracking="tighter"
                  transform="uppercase"
                >
                  Target
                </Text>
                <Text
                  variant="inherit"
                  size="sm"
                  weight="black"
                  leading="none"
                  family="mono"
                >
                  {cardDisplay === "bpi"
                    ? targetBpi.toFixed(2)
                    : target.exScore}
                </Text>
              </Stack>

              <Stack gap="none" align="end">
                <Text
                  opacity={60}
                  variant="inherit"
                  size="8px"
                  weight="black"
                  leading="none"
                  tracking="tighter"
                  transform="uppercase"
                >
                  {cardDisplay === "bpi" ? "My BPI" : "My EX"}
                </Text>
                <Text
                  variant="inherit"
                  size="sm"
                  weight="black"
                  leading="none"
                  family="mono"
                >
                  {item.user.exScore > 0
                    ? cardDisplay === "bpi"
                      ? userBpi.toFixed(2)
                      : item.user.exScore
                    : "-"}
                </Text>
              </Stack>
            </Inline>
          </div>
        </TooltipTrigger>

        <TooltipContent
          side="top"
          className="border-bpim-border bg-bpim-bg/95 p-3 shadow-2xl backdrop-blur-md"
        >
          <AAATableTooltip item={item} />
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

export default AAAGridItem;

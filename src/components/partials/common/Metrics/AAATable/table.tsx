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
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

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
          <Flex
            {...clickableProps((e) => {
              e.stopPropagation();
              setOpen(!open);
            })}
            group
            position="relative"
            cursor="help"
            direction="col"
            gap={2}
            rounded="md"
            p={3}
            transition="all"
            duration={150}
            ease="out"
            border
            select="none"
            color={useWhiteText ? "bpim-text" : "slate-950"}
            borderColor={open ? "white" : "bpim-border"}
            scale={open ? 105 : undefined}
            z={open ? 10 : undefined}
            shadow={open ? "2xl" : undefined}
            _hover={{
              scale: open ? undefined : "[1.04]",
              shadow: open ? undefined : "xl",
            }}
            className={bgColorClass}
            style={{ touchAction: "manipulation" }}
          >
            <Text
              as="h5"
              truncate
              fontSize="xs"
              fontWeight="black"
              leading="none"
            >
              {item.title}{" "}
              <Text opacity={60} fontFamily="mono">
                [{diffChar}]
              </Text>
            </Text>

            <Flex align="end" justify="between">
              <Flex direction="col" gap={0}>
                <Text
                  fontSize="2xs"
                  fontWeight="black"
                  leading="none"
                  opacity={60}
                >
                  Target
                </Text>
                <Text
                  fontFamily="mono"
                  fontSize="sm"
                  fontWeight="black"
                  leading="none"
                >
                  {cardDisplay === "bpi"
                    ? targetBpi.toFixed(2)
                    : target.exScore}
                </Text>
              </Flex>

              <Flex direction="col" align="end" gap={0}>
                <Text
                  fontSize="2xs"
                  fontWeight="black"
                  leading="none"
                  opacity={60}
                >
                  {cardDisplay === "bpi" ? "My BPI" : "My EX"}
                </Text>
                <Text
                  fontFamily="mono"
                  fontSize="sm"
                  fontWeight="black"
                  leading="none"
                >
                  {item.user.exScore > 0
                    ? cardDisplay === "bpi"
                      ? userBpi.toFixed(2)
                      : item.user.exScore
                    : "-"}
                </Text>
              </Flex>
            </Flex>
          </Flex>
        </TooltipTrigger>

        <Box
          asChild
          borderColor="bpim-border"
          bg="bpim-bg/95"
          p={3}
          shadow="2xl"
          backdropBlur="md"
        >
          <TooltipContent side="top">
            <AAATableTooltip item={item} />
          </TooltipContent>
        </Box>
      </Tooltip>
    </TooltipProvider>
  );
};

export default AAAGridItem;

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import GrowBar from "@/components/ui/complex/data/grow-bar/grow-bar";
import { Button } from "@/components/ui/button";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Text from "@/components/ui/complex/layout/box/text";

function tooltipHeader(
  label: string,
  step?: number,
  unit?: "bpi" | "scoreRate",
): string {
  if (step === undefined) return label;
  if (unit === "scoreRate") {
    if (label === "100") return "100%";
    const from = parseInt(label, 10);
    if (isNaN(from)) return label;
    const to = from + step;
    return `${from}% 〜 ${to >= 100 ? "100" : to}%`;
  }
  if (label === "<-10") return "BPI < -10";
  if (label === "100+") return "BPI 100+";
  const from = parseInt(label, 10);
  if (isNaN(from)) return label;
  const to = from + step;
  return `BPI ${from} 〜 ${to >= 100 ? "100+" : to}`;
}

const ChartBarUnit = ({
  label,
  displayLabel,
  axisLabel,
  action,
  open,
  onOpenChange,
  onTap,
  myCount,
  rivalCount,
  maxCount,
  countPerSegment,
  color,
  index,
  totalCount,
  primaryColor,
  warningColor,
  showLabel,
  showCount,
  step,
  unit,
  myName,
  rivalName,
  dense = false,
  maxRef,
}: {
  label: string;
  /** ツールチップ見出し用の表示名（未指定ならlabelから生成） */
  displayLabel?: string;
  /** 軸（棒の下）に出す表示名（未指定ならlabel） */
  axisLabel?: string;
  /** ツールチップに出す操作ボタン。指定時はポインタをツールチップへ移せる */
  action?: { label: string; onClick: () => void };
  /** 開閉状態は親が1つにまとめて持つ（複数が同時に開いたままになるのを防ぐ） */
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** タッチ操作でのタップ。開閉をトグルする */
  onTap: () => void;
  myCount: number;
  rivalCount?: number;
  maxCount: number;
  /** 棒の 1 目盛りが表す曲数 */
  countPerSegment: number;
  color: string;
  index: number;
  totalCount: number;
  primaryColor: string;
  warningColor: string;
  showLabel: boolean;
  showCount: boolean;
  step?: number;
  unit?: "bpi" | "scoreRate";
  myName: string;
  rivalName: string;
  dense?: boolean;
  maxRef?: React.RefObject<HTMLDivElement | null>;
}) => {
  const hasRival = rivalCount !== undefined;
  const myHeight = `${(myCount / maxCount) * 100}%`;
  const rivalHeight = hasRival ? `${(rivalCount! / maxCount) * 100}%` : "0%";
  const segment = (countPerSegment / maxCount) * 100;
  const animDelay = `${Math.min((index / totalCount) * 0.5, 0.5)}s`;

  return (
    <Tooltip open={open} onOpenChange={onOpenChange}>
      <TooltipTrigger asChild>
        <Flex
          ref={maxRef}
          h={hasRival ? 45 : 37}
          cursor="default"
          direction="col"
          align="stretch"
          gap={0}
          minW={dense ? 1 : 0}
          flex={1}
          maxW={dense ? undefined : 15}
          // 操作ボタンがある場合、ホバー外れの判定は Radix（ツールチップ内へ移動可能）に任せる
          onMouseEnter={() => onOpenChange(true)}
          onMouseLeave={action ? undefined : () => onOpenChange(false)}
          data-tooltip-trigger=""
          onClick={() => {
            onTap();
            if (action) onOpenChange(true);
          }}
        >
          <Box position="relative" h={hasRival ? 37.5 : 31} w="full">
            <Flex
              position="absolute"
              bottom={hasRival ? 6.25 : 0}
              left={0}
              right={0}
              h={25}
              align="end"
              justify="center"
              gap={hasRival ? 0.5 : 0}
            >
              <Flex
                position="relative"
                h="full"
                flex={1}
                minW={0}
                direction="col"
                justify="end"
              >
                {showCount && (
                  <Text
                    whitespace="nowrap"
                    textStyle="bodyStrong"
                    numeric
                    tone="default"
                    visibility={myCount > 0 ? "visible" : undefined}
                    display={myCount > 0 ? undefined : "hidden"}
                    position={hasRival ? "absolute" : "relative"}
                    bottom={hasRival ? "[calc(100%+2px)]" : undefined}
                    left={hasRival ? "1/2" : undefined}
                    translateX={hasRival ? "-1/2" : undefined}
                    mb={hasRival ? undefined : 0.5}
                    w={hasRival ? undefined : "full"}
                    textAlign={hasRival ? undefined : "center"}
                  >
                    {myCount}
                  </Text>
                )}
                <GrowBar
                  height={myHeight}
                  segment={segment}
                  color={color}
                  edgeColor={hasRival ? primaryColor : undefined}
                  delay={animDelay}
                />
              </Flex>

              {hasRival && (
                <Flex
                  position="relative"
                  h="full"
                  flex={1}
                  minW={0}
                  direction="col"
                  justify="end"
                >
                  <GrowBar
                    height={rivalHeight}
                    segment={segment}
                    color={color}
                    edgeColor={warningColor}
                    faint
                    delay={animDelay}
                  />
                </Flex>
              )}
            </Flex>

            {hasRival && showCount && (
              <Text
                position="absolute"
                bottom={1.25}
                left="1/2"
                translateX="-1/2"
                whitespace="nowrap"
                textStyle="label"
                tone="warning"
                visibility={rivalCount! > 0 ? "visible" : undefined}
                display={rivalCount! > 0 ? undefined : "hidden"}
              >
                {rivalCount}
              </Text>
            )}
          </Box>

          <Swatch paint="track" shape="square" h="px" w="full" />
          <Flex h={hasRival ? 7.5 : 6} align="center" justify="center">
            {showLabel && (
              <Text whitespace="nowrap" textStyle="label" numeric tone="muted">
                {axisLabel ?? label}
              </Text>
            )}
          </Flex>
        </Flex>
      </TooltipTrigger>
      <Flex asChild direction="col" gap={0.5}>
        <TooltipContent side="top">
          <Text textStyle="strong">
            {displayLabel ?? tooltipHeader(label, step, unit)}
          </Text>
          <span style={{ color: primaryColor }}>
            {myName}: {myCount}
          </span>
          {hasRival && (
            <span style={{ color: warningColor }}>
              {rivalName}: {rivalCount}
            </span>
          )}
          {action && (
            <Box asChild mt={1}>
              <Button type="button" size="xs" onClick={action.onClick}>
                {action.label}
              </Button>
            </Box>
          )}
        </TooltipContent>
      </Flex>
    </Tooltip>
  );
};

export default ChartBarUnit;

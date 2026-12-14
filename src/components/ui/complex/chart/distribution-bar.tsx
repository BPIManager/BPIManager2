import { useEffect, useRef } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";
import Text from "@/components/ui/complex/typography/text";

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
  myCount,
  rivalCount,
  maxCount,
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
  myCount: number;
  rivalCount?: number;
  maxCount: number;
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
  const animDelay = `${Math.min((index / totalCount) * 0.5, 0.5)}s`;
  const heading = displayLabel ?? tooltipHeader(label, step, unit);
  const hoverOnly = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function closeOnLeave() {
    clearTimeout(timer.current);
    if (hoverOnly.current)
      timer.current = setTimeout(() => onOpenChange(false), 180);
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        clearTimeout(timer.current);
        if (next) hoverOnly.current = false;
        onOpenChange(next);
      }}
    >
      <div
        ref={maxRef}
        className={cn("flex-1", dense ? "min-w-1" : "min-w-0 max-w-15")}
      >
        <PopoverTrigger
          type="button"
          aria-label={heading}
          className="relative flex h-45 w-full flex-col items-stretch focus-visible:outline-2 focus-visible:outline-bpim-primary"
          onPointerEnter={(event) => {
            if (event.pointerType !== "mouse") return;
            clearTimeout(timer.current);
            if (!open) {
              hoverOnly.current = true;
              onOpenChange(true);
            }
          }}
          onPointerLeave={closeOnLeave}
          onClick={(event) => {
            if (open && hoverOnly.current) {
              event.preventDefault();
              hoverOnly.current = false;
              clearTimeout(timer.current);
            }
          }}
        >
          <div className="relative h-37.5 w-full">
            <div
              className={cn(
                "absolute bottom-6.25 left-0 right-0 flex h-25 items-end justify-center",
                hasRival ? "gap-0.5" : "gap-0",
              )}
            >
              <Stack
                position="relative"
                height="full"
                gap="none"
                justify="end"
                grow
                minWidth="0"
              >
                {showCount && (
                  <Text
                    variant="inherit"
                    as="span"
                    className={cn(
                      "whitespace-nowrap text-[10px] font-bold text-bpim-primary",
                      myCount > 0 ? "visible" : "hidden",
                      hasRival
                        ? "absolute bottom-[calc(100%+2px)] left-1/2 -translate-x-1/2"
                        : "relative mb-0.5 w-full text-center",
                    )}
                  >
                    {myCount}
                  </Text>
                )}
                <div
                  data-capture-no-anim=""
                  className="w-full origin-bottom rounded-t-xs opacity-90 animate-[bounceGrow_0.6s_ease-out_both]"
                  style={{
                    height: myHeight,
                    backgroundColor: color,
                    borderTop: `2px solid ${primaryColor}`,
                    animationDelay: animDelay,
                  }}
                />
              </Stack>

              {hasRival && (
                <Stack
                  position="relative"
                  height="full"
                  gap="none"
                  justify="end"
                  grow
                  minWidth="0"
                >
                  <div
                    data-capture-no-anim=""
                    className="w-full origin-bottom rounded-t-xs opacity-45 animate-[bounceGrow_0.6s_ease-out_both]"
                    style={{
                      height: rivalHeight,
                      backgroundColor: color,
                      borderTop: `2px solid ${warningColor}`,
                      animationDelay: animDelay,
                    }}
                  />
                </Stack>
              )}
            </div>

            {hasRival && showCount && (
              <Text
                variant="inherit"
                as="span"
                className={cn(
                  "absolute bottom-1.25 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-bold text-bpim-warning",
                  rivalCount! > 0 ? "visible" : "hidden",
                )}
              >
                {rivalCount}
              </Text>
            )}
          </div>

          <div className="h-px w-full bg-bpim-overlay/60" />
          <Inline height="7.5" gap="none" align="stretch" justify="center">
            {showLabel && (
              <Text
                wrap="nowrap"
                variant="inherit"
                size="10px"
                weight="bold"
                color="muted"
                marginTop="md"
              >
                {axisLabel ?? label}
              </Text>
            )}
          </Inline>
        </PopoverTrigger>
      </div>
      <PopoverContent
        side="top"
        aria-label={heading}
        className="w-max max-w-60 gap-1 px-3 py-2 text-xs"
        onPointerEnter={() => clearTimeout(timer.current)}
        onPointerLeave={closeOnLeave}
        onOpenAutoFocus={(event) => {
          if (hoverOnly.current) event.preventDefault();
        }}
        onCloseAutoFocus={(event) => {
          if (hoverOnly.current) event.preventDefault();
        }}
      >
        <Text variant="inherit" weight="bold">
          {heading}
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
          <Button
            type="button"
            onClick={() => {
              onOpenChange(false);
              action.onClick();
            }}
            background="primary"
            textSize="xs"
            foreground="white"
            transition="colors"
            hoverBackground="primary-strong"
            marginTop="xs"
            paddingX="md"
            paddingY="xs"
            weight="bold"
          >
            {action.label}
          </Button>
        )}
      </PopoverContent>
    </Popover>
  );
};

export default ChartBarUnit;

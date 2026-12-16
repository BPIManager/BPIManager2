import type { ElementType } from "react";
import { cn } from "@/lib/utils";
import Box, { type BoxProps } from "@/components/ui/complex/layout/box/box";

const TONE = {
  primary: "bg-bpim-primary",
  /** 主色の薄い塗り（棒の背景・目立たない系列） */
  primarySoft: "bg-bpim-primary/20",
  success: "bg-bpim-success",
  warning: "bg-bpim-warning",
  danger: "bg-bpim-danger",
  info: "bg-bpim-info",
  muted: "bg-bpim-muted",
  /** 棒・進み具合の土台 */
  track: "bg-bpim-overlay",
  /** 区切りの線 */
  rule: "bg-bpim-border",
  /** 親の文字色で塗る（tone で色を切り替える） */
  current: "bg-current",
  /** 色をデータから style・className で渡す（形だけを決める） */
  data: "",
} as const;

const SHAPE = {
  /** 凡例の点・進み具合のバー */
  round: "rounded-full",
  /** グラフの棒 */
  bar: "rounded-sm",
  square: "rounded-none",
  /** 棒の上の現在地の印（縁取り付きの丸） */
  marker: "rounded-full border-2 border-bpim-bg shadow-sm",
} as const;

export type SwatchTone = keyof typeof TONE;
export type SwatchProps<T extends ElementType = "span"> = BoxProps<T> & {
  /** 塗りの色 */
  paint?: SwatchTone;
  shape?: keyof typeof SHAPE;
};

/**
 * 凡例の点・棒・進み具合のバー・アイコンを載せる丸など、色そのものを見せる小さな面。大きさは h・w で渡す
 * （中に置くアイコンの色は tone）
 */
export default function Swatch<T extends ElementType = "span">({
  paint = "primary",
  shape = "round",
  className,
  ...props
}: SwatchProps<T>) {
  return (
    <Box
      as="span"
      display="block"
      {...(props as BoxProps<T>)}
      className={cn(TONE[paint], SHAPE[shape], className)}
    />
  );
}

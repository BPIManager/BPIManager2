import type { ElementType } from "react";
import { cn } from "@/lib/utils";
import Box, { type BoxProps } from "@/components/ui/complex/layout/box/box";

const VARIANT = {
  /** カードの中で区切る面（薄い塗り＋枠） */
  inset: "border border-bpim-border bg-bpim-surface-2/60",
  /** 枠だけ */
  outline: "border border-bpim-border",
  /** 枠なしの薄い塗り */
  tint: "bg-bpim-overlay/40",
  /** 背景色まで沈めた面（入力欄の周り・コード・プレビュー） */
  sunken: "border border-bpim-border bg-bpim-bg",
  /** カードと同じ塗りで枠なし（一覧の 1 曲等、詰めて並べる行） */
  plain: "bg-bpim-surface",
  /** カードと同じ塗りの面（並べ替えの項目・背景の上に直に置く行） */
  raised: "border border-bpim-border bg-bpim-surface",
  /** 破線の枠。ドロップ先・追加の受け皿 */
  dashed: "border-2 border-dashed border-bpim-border/40",
  /** 浮かせて重ねる面（グラフのツールチップ等） */
  floating: "border border-bpim-border bg-bpim-surface shadow-lg",
  /** 主色で目立たせる面 */
  accent: "border border-bpim-primary/30 bg-bpim-primary/10",
  /** 塗りも枠もない、押せる行（メニュー・一覧の項目）。interactive と使う */
  ghost: "",
  /** ページの背景色で塗った帯。上に貼り付く絞り込みの欄等 */
  toolbar: "border-b border-bpim-border bg-bpim-bg",
  /** 半透明でぼかした帯。スクロールしても上に残る見出し */
  frosted: "border-b border-bpim-border bg-bpim-bg/80 backdrop-blur-md",
  /** 一覧・表の見出しの行 */
  listHeader: "border-b border-bpim-border bg-bpim-surface-2",
  /** 一覧の行。下に区切り線を引く */
  divided: "border-b border-bpim-border last:border-b-0",
  /** 一覧の行。区切り線を引かず、1 行おきに塗って横に長い行を追いやすくする */
  striped: "even:bg-bpim-surface-2/60",
  /** 左に主色の太い線を引いた見出しのまとまり */
  marked: "border-l-4 border-bpim-primary",
  /** 左に線を引いた補足の欄（抜かれた相手の一覧等） */
  callout: "border-l-2 border-bpim-warning/50 bg-bpim-warning/5",
  /** 動画・キャンバスを載せる黒い面 */
  media: "overflow-hidden bg-black",
  success: "border border-bpim-success/30 bg-bpim-success/10",
  warning: "border border-bpim-warning/30 bg-bpim-warning/10",
  danger: "border border-bpim-danger/30 bg-bpim-danger/10",
} as const;

const PADDING = {
  none: "",
  /** チップ・小さなラベル */
  xs: "px-2 py-0.5",
  /** 行・ボタン状の面 */
  sm: "px-3 py-2",
  md: "p-3",
  lg: "p-4",
  xl: "p-6",
} as const;

const SHAPE = {
  default: "rounded-lg",
  /** カードと同じ角丸（一覧全体を囲む枠等） */
  card: "rounded-xl",
  pill: "rounded-full",
  circle: "rounded-full",
  /** 数値・頭文字の小さな札 */
  chip: "rounded-sm",
  square: "rounded-none",
} as const;

const TINT = {
  none: "",
  /** 勝っている・伸びた行 */
  success: "bg-bpim-success/5",
  /** 負けている行 */
  danger: "bg-bpim-danger/5",
  /** 抜かれた等、目を引きたい行 */
  alert: "bg-bpim-danger/10",
  /** 自分の行 */
  self: "bg-bpim-primary/10",
  /** 探している相手等、目印を付けた行 */
  highlight: "bg-bpim-info/15",
  /** 実在しない行（境界・目安の値） */
  virtual: "bg-bpim-overlay/30",
} as const;

export type SurfaceVariant = keyof typeof VARIANT;
export type SurfaceShape = keyof typeof SHAPE;
export const SURFACE_VARIANTS = Object.keys(VARIANT) as SurfaceVariant[];
export const SURFACE_SHAPES = Object.keys(SHAPE) as SurfaceShape[];
export type SurfacePadding = keyof typeof PADDING;
export type SurfaceProps<T extends ElementType = "div"> = BoxProps<T> & {
  variant?: SurfaceVariant;
  /** 内側の余白 */
  padding?: SurfacePadding;
  /** 角の形。既定は rounded-lg（カードの内側なのでカードより小さい） */
  shape?: SurfaceShape;
  /** 触れたときに少し明るくする（押せる面） */
  interactive?: boolean;
  /** 選んでいる状態（標準の選択中の枠） */
  selected?: boolean;
  /** 行の状態を表す薄い塗り。divided・ghost の行に重ねる */
  tint?: keyof typeof TINT;
};

/**
 * カードの内側に置く面。塗り・枠・角丸・余白の組み合わせを variant と padding で選ぶ。
 * 並べ方は Box と同じ props で渡す（display="flex" direction="col" gap={2} 等）
 */
export default function Surface<T extends ElementType = "div">({
  variant = "inset",
  padding = "none",
  shape = "default",
  interactive,
  selected,
  tint = "none",
  className,
  ...props
}: SurfaceProps<T>) {
  return (
    <Box
      {...(props as BoxProps<T>)}
      className={cn(
        VARIANT[variant],
        PADDING[padding],
        TINT[tint],
        shape !== "default"
          ? SHAPE[shape]
          : variant === "divided" ||
              variant === "striped" ||
              variant === "listHeader" ||
              variant === "toolbar" ||
              variant === "frosted" ||
              variant === "marked"
            ? "rounded-none"
            : variant === "callout"
              ? "rounded-r-sm"
              : SHAPE.default,
        interactive &&
          "cursor-pointer focus-visible:outline-2 focus-visible:outline-bpim-primary disabled:pointer-events-none disabled:opacity-50",
        interactive &&
          (variant === "ghost" || variant === "divided" || variant === "striped"
            ? "transition-colors hover:bg-bpim-overlay/50"
            : "transition-colors hover:border-bpim-primary/50 hover:bg-bpim-overlay/60"),
        selected &&
          "border-bpim-primary bg-bpim-primary/10 shadow-sm shadow-bpim-primary/20 hover:border-bpim-primary hover:bg-bpim-primary/10",
        className,
      )}
    />
  );
}

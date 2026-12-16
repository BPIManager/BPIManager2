import { cn } from "@/lib/utils";

const SHAPE = {
  /** 文字・小さな部品 */
  text: "rounded-md",
  /** ボタン・入力欄・行 */
  control: "rounded-lg",
  /** カード・グラフの枠 */
  card: "rounded-xl",
  /** アバター・丸いバッジ */
  circle: "rounded-full",
  /** グラフの棒 */
  bar: "rounded-sm",
} as const;

function Skeleton({
  className,
  shape = "text",
  ...props
}: React.ComponentProps<"div"> & {
  /** 置き換わる要素の形。角丸が決まる */
  shape?: keyof typeof SHAPE;
}) {
  return (
    <div
      data-slot="skeleton"
      className={cn("animate-pulse bg-bpim-surface-2", SHAPE[shape], className)}
      {...props}
    />
  );
}

export { Skeleton };

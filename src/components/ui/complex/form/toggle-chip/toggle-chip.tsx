import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const APPEARANCE = {
  /** 絞り込みの入り・切り。切りは破線、入りは color の色で枠と文字を塗る */
  filter: {
    base: "gap-1 px-2 py-0.5 text-xs tabular-nums",
    on: "border-current bg-bpim-overlay",
    off: "border-dashed border-bpim-border text-bpim-muted",
  },
  /** 並べ替え等の小さな切り替え。選んだものは文字色の枠 */
  outline: {
    base: "px-2 py-1 text-2xs",
    on: "border-bpim-text text-bpim-text",
    off: "border-bpim-border text-bpim-muted hover:border-bpim-text hover:text-bpim-text",
  },
  /** 塗りで切り替える小さなボタン（並べ替えの基準等） */
  solid: {
    base: "gap-1 border-transparent px-2 py-1 text-xs font-bold",
    on: "bg-bpim-primary text-bpim-bg",
    off: "bg-bpim-overlay text-bpim-muted hover:text-bpim-text",
  },
  /** カードの中のタブ風の切り替え */
  tab: {
    base: "gap-1.5 rounded-lg border-transparent px-3 py-2 text-xs font-bold",
    on: "bg-bpim-primary/15 text-bpim-primary",
    off: "text-bpim-muted hover:bg-bpim-overlay/50 hover:text-bpim-text",
  },
  /** 絞り込みの帯に並べる四角い入り・切り */
  gauge: {
    base: "h-9 min-w-10 justify-center rounded-md border-transparent px-2.5 font-num text-sm font-bold",
    on: "bg-bpim-text text-bpim-bg",
    off: "bg-bpim-overlay text-bpim-muted hover:text-bpim-text",
  },
  /** 一つを選ぶ選択肢 */
  choice: {
    base: "px-3 py-2 text-xs font-bold",
    on: "border-bpim-primary/40 bg-bpim-primary/20 text-bpim-primary",
    off: "border-bpim-border bg-bpim-overlay text-bpim-muted hover:border-bpim-primary/30",
  },
} as const;

export interface ToggleChipProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "color"
> {
  pressed: boolean;
  appearance?: keyof typeof APPEARANCE;
  /** sm は、一覧の上に貼り付く絞り込みの帯に並べる小さめのもの（gauge 用） */
  size?: "sm" | "md";
  /** 入りのときの文字色のクラス（判定色等） */
  color?: string;
}

/** 押すと入り・切りが変わる丸いチップ。aria-pressed で状態を伝える */
export default function ToggleChip({
  pressed,
  appearance = "filter",
  size = "md",
  color,
  className,
  ...props
}: ToggleChipProps) {
  const a = APPEARANCE[appearance];
  return (
    <button
      type="button"
      aria-pressed={pressed}
      {...props}
      className={cn(
        "inline-flex cursor-pointer items-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-bpim-primary",
        a.base,
        appearance === "gauge" && size === "sm" && "h-8 min-w-8 px-2 text-xs",
        pressed ? a.on : a.off,
        pressed && color,
        className,
      )}
    />
  );
}

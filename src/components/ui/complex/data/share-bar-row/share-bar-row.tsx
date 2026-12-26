import type { ElementType } from "react";
import { cn } from "@/lib/utils";
import { playWhenVisible } from "@/lib/motion";
import Box, { type BoxProps } from "@/components/ui/complex/layout/box/box";

export type ShareBarRowProps<T extends ElementType = "button"> = Omit<
  BoxProps<T>,
  "children"
> & {
  label: string;
  /** 0〜100 */
  percent: number;
  /** 主な項目。文字を太くし、棒を濃く塗る */
  emphasis?: boolean;
};

/** 「名前・割合の棒・%」の押せる 1 行（譜面の要素の割合等）。リンクにするときは as で渡す */
export default function ShareBarRow<T extends ElementType = "button">({
  label,
  percent,
  emphasis = false,
  className,
  ...props
}: ShareBarRowProps<T>) {
  return (
    <Box
      as="button"
      {...(props as BoxProps<T>)}
      className={cn(
        "grid w-full grid-cols-[4.5rem_1fr_2.5rem] items-center gap-2 rounded-md py-1 text-left text-xs transition-colors hover:bg-bpim-overlay/60 focus-visible:outline-2 focus-visible:outline-bpim-primary",
        className,
      )}
    >
      <span
        className={emphasis ? "font-bold text-bpim-text" : "text-bpim-muted"}
      >
        {label}
      </span>
      <span className="h-2 overflow-hidden rounded-full bg-bpim-overlay">
        <span
          ref={playWhenVisible}
          className={cn(
            "block h-full origin-left animate-[bpimBarInX_0.75s_var(--ease-boing)_backwards] rounded-full motion-reduce:animate-none",
            emphasis ? "bg-bpim-primary" : "bg-bpim-primary/20",
          )}
          style={{ width: `${percent}%` }}
        />
      </span>
      <span className="text-right text-bpim-text tabular-nums">{percent}%</span>
    </Box>
  );
}

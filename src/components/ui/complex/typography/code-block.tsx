import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const CODE_BLOCK_VARIANTS = {
  feedback:
    "mt-2 max-h-48 overflow-auto font-mono break-all whitespace-pre-wrap text-bpim-muted",
  error: "whitespace-pre-wrap break-all p-2",
  fetchError:
    "max-h-50 w-full overflow-y-auto whitespace-pre-wrap break-all rounded-md border border-bpim-border bg-bpim-bg/40 p-4 font-mono text-[10px] text-bpim-muted scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent",
  formula:
    "overflow-x-auto rounded-md bg-bpim-surface-2 p-3 text-[11px] leading-relaxed whitespace-pre-wrap",
  muted: "mt-2 text-bpim-muted",
} as const;

export type CodeBlockVariant = keyof typeof CODE_BLOCK_VARIANTS;

type CodeBlockProps = ComponentProps<"pre"> & {
  variant?: CodeBlockVariant;
};

export function CodeBlock({
  variant = "muted",
  className,
  ...props
}: CodeBlockProps) {
  return (
    <pre
      data-slot="code-block"
      className={cn(CODE_BLOCK_VARIANTS[variant], className)}
      {...props}
    />
  );
}

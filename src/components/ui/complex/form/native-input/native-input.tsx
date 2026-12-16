import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const CHOICE = new Set(["radio", "checkbox", "range"]);

/** 標準の入力欄・選択欄の枠。NativeSelect と共有する */
export const NATIVE_FIELD =
  "h-8 rounded-lg border border-bpim-border bg-bpim-bg px-2 text-xs text-bpim-text outline-none focus-visible:ring-1 focus-visible:ring-bpim-primary disabled:opacity-50";

/** ブラウザ標準の入力。ラジオ・チェック・スライダーは主色、数値・文字は枠付きの欄で描く */
function NativeInput({ type, className, ...props }: ComponentProps<"input">) {
  return (
    <input
      type={type}
      className={cn(
        CHOICE.has(type ?? "text") ? "accent-bpim-primary" : NATIVE_FIELD,
        type === "range" && "w-full",
        type === "number" && "font-mono",
        className,
      )}
      {...props}
    />
  );
}

export default NativeInput;

import type { ElementType } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import Box, { type BoxProps } from "@/components/ui/complex/layout/box/box";

const SIZE = {
  xs: "h-3 w-3",
  sm: "h-3.5 w-3.5",
  md: "h-4 w-4",
  lg: "h-5 w-5",
  xl: "h-8 w-8",
} as const;

export type InlineSpinnerProps = Omit<BoxProps<"svg">, "as" | "size"> & {
  /** 回すアイコン（既定は Loader2） */
  icon?: ElementType;
  size?: keyof typeof SIZE;
};

/**
 * ボタンや文字の横に置く、回る読み込み中のアイコン。動きを減らす設定では止まる
 */
export default function InlineSpinner({
  icon = Loader2,
  size = "md",
  className,
  ...props
}: InlineSpinnerProps) {
  return (
    <Box
      as={icon}
      aria-hidden
      {...(props as BoxProps<ElementType>)}
      className={cn(
        "shrink-0 animate-spin motion-reduce:animate-none",
        SIZE[size],
        className,
      )}
    />
  );
}

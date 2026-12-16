import type { ElementType } from "react";
import { cn } from "@/lib/utils";
import Box, { type BoxProps } from "@/components/ui/complex/layout/box/box";

const VARIANT = {
  /** 文の中のリンク。常に下線を引き、触れると下線が濃くなる */
  inline:
    "underline decoration-bpim-primary/30 underline-offset-4 hover:decoration-bpim-primary",
  /** 単独で置くリンク・文字のボタン。触れたときだけ下線 */
  standalone: "hover:underline underline-offset-4",
  /** 色だけ変わる控えめな操作（戻る・追加・解除等） */
  quiet: "hover:text-bpim-text",
  /** 文字色のまま、触れると少し薄くなる（数字のリンク等） */
  fade: "transition-opacity hover:opacity-80",
} as const;

export type TextLinkProps<T extends ElementType = "a"> = BoxProps<T> & {
  variant?: keyof typeof VARIANT;
};

/**
 * 文字だけのリンク・ボタン。要素は as（"a"・"button"）、Next の Link には asChild で渡す。
 * 文字の役割と色は textStyle・tone で選ぶ（既定は primary）
 */
export default function TextLink<T extends ElementType = "a">({
  variant = "standalone",
  className,
  ...props
}: TextLinkProps<T>) {
  return (
    <Box
      as="a"
      tone="primary"
      {...(props as BoxProps<T>)}
      className={cn(
        "inline-flex cursor-pointer items-center gap-1 rounded-sm transition-colors",
        "focus-visible:ring-2 focus-visible:ring-bpim-primary/50 focus-visible:outline-none",
        VARIANT[variant],
        className,
      )}
    />
  );
}

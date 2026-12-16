import type { ElementType } from "react";
import { cn } from "@/lib/utils";
import Box, { type BoxProps } from "@/components/ui/complex/layout/box/box";

export type DropZoneProps<T extends ElementType = "label"> = BoxProps<T> & {
  /** ファイルを上に重ねているあいだ */
  active?: boolean;
};

/**
 * ファイルを落とす・押して選ぶ大きな破線の欄。中のファイル入力は label で包む（as="label"）。
 * 選ぶ前に別の操作が要るときは as="button" にする
 */
export default function DropZone<T extends ElementType = "label">({
  active = false,
  className,
  ...props
}: DropZoneProps<T>) {
  return (
    <Box
      as="label"
      {...(props as BoxProps<T>)}
      className={cn(
        "flex w-full cursor-pointer flex-col items-center gap-4 rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors focus-within:ring-2 focus-within:ring-bpim-primary focus-visible:outline-2 focus-visible:outline-bpim-primary",
        active
          ? "border-bpim-primary bg-bpim-primary/15"
          : "border-bpim-primary/40 bg-bpim-primary/5 hover:border-bpim-primary/70 hover:bg-bpim-primary/10",
        className,
      )}
    />
  );
}

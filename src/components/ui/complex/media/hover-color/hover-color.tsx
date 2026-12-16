import type { ComponentProps } from "react";
import { Slot } from "radix-ui";
import { cn } from "@/lib/utils";

/** 子の画像・動画を白黒で薄く見せ、親の group に触れたときだけ色を戻す */
export default function HoverColor({
  className,
  ...props
}: ComponentProps<typeof Slot.Root>) {
  return (
    <Slot.Root
      {...props}
      className={cn(
        "opacity-80 grayscale transition-[filter,opacity] duration-200 group-hover:opacity-100 group-hover:grayscale-0 motion-reduce:transition-none",
        className,
      )}
    />
  );
}

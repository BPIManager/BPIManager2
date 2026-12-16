import type { ReactNode } from "react";
import { Slot } from "radix-ui";
import { cn } from "@/lib/utils";

export interface BackdropCanvasProps {
  /** 中に置く canvas */
  children: ReactNode;
  /** ドット絵として拡大する（ぼかさない） */
  pixelated?: boolean;
}

/** テーマの背景を描く canvas。画面いっぱいに固定し、中身の後ろに置いて触れないようにする */
export default function BackdropCanvas({
  children,
  pixelated = false,
}: BackdropCanvasProps) {
  return (
    <Slot.Root
      aria-hidden="true"
      className={cn(
        "pointer-events-none fixed inset-0 -z-1 h-full w-full",
        pixelated && "[image-rendering:pixelated]",
      )}
    >
      {children}
    </Slot.Root>
  );
}

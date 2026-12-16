import type { ReactNode } from "react";
import { Slot } from "radix-ui";
import { cn } from "@/lib/utils";

const DRAG = {
  none: "",
  /** 上下に動かして調整する */
  vertical: "cursor-ns-resize",
} as const;

export interface CanvasFrameProps {
  /** 中に置く canvas（className は合わせる） */
  children: ReactNode;
  /** 操作できないときは薄くする */
  disabled?: boolean;
  /** ドラッグで操作する向き（カーソルの形） */
  drag?: keyof typeof DRAG;
}

/** ドラッグで調整する canvas の黒い面。タッチのスクロールを止め、フォーカスで枠を出す */
export default function CanvasFrame({
  children,
  disabled = false,
  drag = "none",
}: CanvasFrameProps) {
  return (
    <Slot.Root
      className={cn(
        "w-full touch-none rounded-lg bg-black outline-none focus-visible:ring-2 focus-visible:ring-bpim-primary",
        disabled ? "opacity-60" : DRAG[drag],
      )}
    >
      {children}
    </Slot.Root>
  );
}

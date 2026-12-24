import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** これより後ろは同時に出す（下のカードほど長く待たせない） */
const MAX_STEP = 8;

export interface RiseInProps extends ComponentProps<"div"> {
  /** 並びの何番目か。1 つごとに少し遅れて出る */
  index?: number;
}

/** 画面を開いたとき、カードを上から順に少し持ち上げながら出す入れ物 */
export default function RiseIn({
  index = 0,
  className,
  style,
  ...props
}: RiseInProps) {
  return (
    <div
      {...props}
      className={cn(
        "min-w-0 empty:hidden animate-[bpimRiseIn_0.65s_var(--ease-spring)_backwards] motion-reduce:animate-none",
        className,
      )}
      style={{
        ...style,
        animationDelay: `${Math.min(index, MAX_STEP) * 45}ms`,
      }}
    />
  );
}

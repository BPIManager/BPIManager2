import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export interface HeatCellProps extends ComponentProps<"div"> {
  /** 塗りの色（回数に応じた色） */
  color: string;
  /** まだ来ていない日等、触れても反応しないマス */
  inert?: boolean;
}

/** 活動の多さを色で表す小さなマス。触れると少し大きく明るくなる */
export default function HeatCell({
  color,
  inert = false,
  className,
  style,
  ...props
}: HeatCellProps) {
  return (
    <div
      {...props}
      className={cn(
        "h-2.75 w-2.75 rounded-xs transition-[scale,filter] duration-200 motion-reduce:transition-none",
        inert
          ? "cursor-default"
          : "cursor-pointer hover:scale-125 hover:brightness-125",
        className,
      )}
      style={{ backgroundColor: color, ...style }}
    />
  );
}

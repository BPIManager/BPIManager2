import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** 横に長い中身を横スクロールで見せる帯。細いスクロールバーの分だけ下を空ける */
export default function ScrollStrip({
  className,
  ...props
}: ComponentProps<"div">) {
  return (
    <div
      {...props}
      className={cn("scrollbar-slim overflow-x-auto pb-2", className)}
    />
  );
}

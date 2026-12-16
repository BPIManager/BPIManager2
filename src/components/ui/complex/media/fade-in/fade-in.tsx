import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** 読み込み後の中身をふわっと出す入れ物（動きを減らす設定では出すだけ） */
export default function FadeIn({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      {...props}
      className={cn(
        "w-full motion-safe:animate-in motion-safe:fade-in motion-safe:duration-500",
        className,
      )}
    />
  );
}

import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface DashCardProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
  /** 見出しを持つまとまりは section にする */
  as?: "div" | "section";
  className?: string;
}

/**
 * ページ直下に置く最上位のカード。中にカードを重ねず、内側のまとまりは tint・区切り線・余白で分ける。
 * 余白を変えるときは className の p-* で上書きする。
 */
export default function DashCard({
  children,
  as: Tag = "div",
  className,
  ...rest
}: DashCardProps) {
  return (
    <Tag
      className={cn(
        "w-full rounded-xl border border-bpim-border bg-bpim-surface p-5",
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
}

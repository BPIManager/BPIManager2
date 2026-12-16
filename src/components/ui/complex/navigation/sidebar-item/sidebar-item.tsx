import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const INDENT = {
  none: "pl-3",
  /** 展開中のサイドバーで一段下げる */
  nested: "pl-8",
  /** 畳んだサイドバーでは下げず、触れて開いたときだけ下げる */
  nestedCollapsed: "pl-3 group-hover/sidebar:pl-9",
} as const;

export interface SidebarItemProps
  extends Omit<ComponentProps<typeof Button>, "variant" | "size"> {
  /** 今いるページの項目 */
  active?: boolean;
  indent?: keyof typeof INDENT;
  /** 準備中で押せない項目 */
  unavailable?: boolean;
}

/** サイドバーのメニューの 1 行。中身（アイコン・文字）は children、リンクは asChild で渡す */
export default function SidebarItem({
  active = false,
  indent = "none",
  unavailable = false,
  className,
  ...props
}: SidebarItemProps) {
  return (
    <Button
      variant={active ? "secondary" : "ghost"}
      size="sm"
      aria-disabled={unavailable || undefined}
      {...props}
      className={cn(
        "w-full justify-start font-bold",
        INDENT[indent],
        active ? "bg-bpim-overlay/60" : "text-bpim-text",
        unavailable && "cursor-not-allowed opacity-50",
        className,
      )}
    />
  );
}

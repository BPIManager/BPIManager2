import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const INDENT = {
  none: "pl-3",
  /** 展開中のサイドバーで一段下げる */
  nested: "pl-8",
  /** 畳んだサイドバーでは下げず、触れて開いたときだけ下げる */
  nestedCollapsed: "pl-3 group-hover/sidebar:pl-9",
} as const;

export interface SidebarItemProps extends Omit<
  ComponentProps<typeof Button>,
  "variant" | "size"
> {
  /** 今いるページの項目 */
  active?: boolean;
  indent?: keyof typeof INDENT;
  /** 準備中で押せない項目 */
  unavailable?: boolean;
  /** 項目のまとまりを開け閉めする見出し（控えめな色、開いても塗らない） */
  section?: boolean;
  /** 畳んだサイドバーでは隠し、触れて開いたときだけ出す */
  revealOnHover?: boolean;
}

/** サイドバーのメニューの 1 行。中身（アイコン・文字）は children、リンクは asChild で渡す */
export default function SidebarItem({
  active = false,
  indent = "none",
  unavailable = false,
  section = false,
  revealOnHover = false,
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
        section
          ? "gap-3 text-bpim-muted data-[state=open]:bg-transparent"
          : active
            ? "bg-bpim-overlay/60"
            : "text-bpim-text",
        revealOnHover && "hidden group-hover/sidebar:flex",
        unavailable && "cursor-not-allowed opacity-50",
        className,
      )}
    />
  );
}

/** 項目の文字。畳んだサイドバーでは透明にし、触れて開いたときと展開中だけ見せる */
export function SidebarLabel({
  expanded,
  children,
}: {
  expanded: boolean;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "flex-1 overflow-hidden text-left whitespace-nowrap transition-opacity duration-150",
        expanded ? "opacity-100" : "opacity-0 group-hover/sidebar:opacity-100",
      )}
    >
      {children}
    </span>
  );
}

/** 文字の後ろに付ける札・アイコン。畳んだサイドバーでは隠し、触れて開いたときだけ出す */
export function SidebarReveal({
  expanded,
  children,
}: {
  expanded: boolean;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "shrink-0 items-center",
        expanded ? "flex" : "hidden group-hover/sidebar:flex",
      )}
    >
      {children}
    </span>
  );
}

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const INDENT = {
  none: "pl-3",
  /** 展開中のサイドバーで一段下げる */
  nested: "pl-8",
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
}

/** サイドバーのメニューの 1 行。中身（アイコン・文字）は children、リンクは asChild で渡す */
export default function SidebarItem({
  active = false,
  indent = "none",
  unavailable = false,
  section = false,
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
        unavailable && "cursor-not-allowed opacity-50",
        className,
      )}
    />
  );
}

/** 項目の文字。畳んだサイドバーでは透明にする */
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
        expanded ? "opacity-100" : "opacity-0",
      )}
    >
      {children}
    </span>
  );
}

/** 文字の後ろに付ける札・アイコン。畳んだサイドバーでは隠す */
export function SidebarReveal({
  expanded,
  children,
}: {
  expanded: boolean;
  children: ReactNode;
}) {
  if (!expanded) return null;
  return <span className="flex shrink-0 items-center">{children}</span>;
}

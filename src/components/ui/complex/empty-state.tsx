import type { ComponentType, ReactNode } from "react";
import { Inbox } from "lucide-react";
import { cn } from "@/lib/utils";

export interface EmptyStateProps {
  title: ReactNode;
  description?: ReactNode;
  icon?: ComponentType<{ className?: string }>;
  /** 次に取れる操作（ボタン・リンク） */
  action?: ReactNode;
  /** compact はカード内の一覧が空のとき、default はページ・カード全体が空のとき */
  size?: "compact" | "default";
  className?: string;
}

/**
 * 表示するデータが無いときの案内。取得に失敗したときは FetchErrorState を使う。
 */
export default function EmptyState({
  title,
  description,
  icon: Icon = Inbox,
  action,
  size = "default",
  className,
}: EmptyStateProps) {
  const compact = size === "compact";
  return (
    <div
      className={cn(
        "flex w-full flex-col items-center justify-center text-center",
        compact ? "gap-2 py-6" : "gap-4 py-12",
        className,
      )}
    >
      <div
        className={cn(
          "flex items-center justify-center rounded-full bg-bpim-surface-2 text-bpim-muted",
          compact ? "p-2.5" : "p-4",
        )}
      >
        <Icon className={compact ? "h-4 w-4" : "h-6 w-6"} aria-hidden />
      </div>
      <div className="flex max-w-md flex-col gap-1">
        <p
          className={cn(
            "font-bold text-bpim-text",
            compact ? "text-xs" : "text-sm",
          )}
        >
          {title}
        </p>
        {description && (
          <p className="text-xs leading-relaxed text-bpim-muted">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

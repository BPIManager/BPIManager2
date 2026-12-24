import type { ComponentType, ReactNode } from "react";
import { Inbox } from "lucide-react";
import { cn } from "@/lib/utils";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";

const SIZE = {
  compact: {
    root: "gap-2 py-6",
    bubble: "bg-bpim-surface-2 p-2.5 text-bpim-muted",
    icon: "h-4 w-4",
    text: "max-w-md gap-1",
    title: "text-xs",
    description: "text-xs leading-relaxed",
  },
  default: {
    root: "gap-4 py-12",
    bubble: "bg-bpim-surface-2 p-4 text-bpim-muted",
    icon: "h-6 w-6",
    text: "max-w-md gap-1",
    title: "text-sm",
    description: "text-xs leading-relaxed",
  },
  page: {
    root: "gap-4",
    bubble: "h-18 w-18 overflow-hidden bg-bpim-primary/20 text-bpim-primary",
    icon: "h-10 w-10",
    text: "items-center gap-3",
    title: "text-xl md:text-2xl",
    description: "flex max-w-lg flex-col gap-3 text-sm leading-relaxed",
  },
} as const;

export interface EmptyStateProps {
  title: ReactNode;
  description?: ReactNode;
  icon?: ComponentType<{ className?: string }>;
  /** 次に取れる操作（ボタン・リンク） */
  action?: ReactNode;
  /** compact はカード内の一覧、default はカード全体が空のとき。page は破線のカードごと描き、最初の一歩を大きく案内する */
  size?: keyof typeof SIZE;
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
  const style = SIZE[size];
  const Title = size === "page" ? "h3" : "p";
  const body = (
    <div
      className={cn(
        "flex w-full flex-col items-center justify-center text-center",
        style.root,
        className,
      )}
    >
      <div
        className={cn(
          "flex items-center justify-center rounded-full",
          style.bubble,
        )}
      >
        <Icon className={style.icon} aria-hidden />
      </div>
      <div className={cn("flex flex-col", style.text)}>
        <Title className={cn("font-bold text-bpim-text", style.title)}>
          {title}
        </Title>
        {description && (
          <div className={cn("text-bpim-muted", style.description)}>
            {description}
          </div>
        )}
      </div>
      {action}
    </div>
  );
  return size === "page" ? (
    <DashCard variant="dashed" padding="xl">
      {body}
    </DashCard>
  ) : (
    body
  );
}

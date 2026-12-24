import type { ComponentType, HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";

export interface SettingRowProps extends Omit<
  HTMLAttributes<HTMLElement>,
  "title"
> {
  title: ReactNode;
  description?: ReactNode;
  icon?: ComponentType<{ className?: string }>;
  /** 右に置く操作。モーダル等の付属物も children で渡せる */
  children?: ReactNode;
  as?: "div" | "section";
  /** 操作が横に長いとき。スマホでは説明の下に置く */
  stacked?: boolean;
  /** 取り消せない操作 */
  danger?: boolean;
  className?: string;
}

/**
 * 設定画面の 1 項目。見出し・説明を左、操作を右に置く。SettingGroup の中に並べる。
 */
export default function SettingRow({
  title,
  description,
  icon: Icon,
  children,
  as: Tag = "div",
  stacked,
  danger,
  className,
  ...rest
}: SettingRowProps) {
  return (
    <Tag
      className={cn(
        "flex scroll-mt-20 gap-4 py-4 first:pt-0 last:pb-0",
        stacked
          ? "flex-col md:flex-row md:items-center md:justify-between"
          : "items-center justify-between",
        className,
      )}
      {...rest}
    >
      <div className="flex min-w-0 gap-3">
        {Icon && (
          <Icon
            className={cn(
              "mt-0.5 h-4 w-4 shrink-0",
              danger ? "text-bpim-danger" : "text-bpim-primary",
            )}
            aria-hidden
          />
        )}
        <div className="flex min-w-0 flex-col gap-1">
          <span
            className={cn(
              "text-sm font-bold",
              danger ? "text-bpim-danger" : "text-bpim-text",
            )}
          >
            {title}
          </span>
          {description && (
            <div className="text-xs leading-relaxed text-bpim-muted">
              {description}
            </div>
          )}
        </div>
      </div>
      {children}
    </Tag>
  );
}

/** 設定項目のまとまり。1 枚のカードに項目を区切り線で並べる */
export function SettingGroup({
  title,
  note,
  children,
}: {
  title: string;
  /** 全項目に当てはまる補足。見出しの横に置く */
  note?: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2">
      <div className="flex flex-wrap items-baseline gap-x-2">
        <h2 className="text-xs font-bold text-bpim-muted">{title}</h2>
        {note && <p className="text-2xs text-bpim-muted">{note}</p>}
      </div>
      <DashCard className="flex flex-col divide-y divide-bpim-border">
        {children}
      </DashCard>
    </section>
  );
}

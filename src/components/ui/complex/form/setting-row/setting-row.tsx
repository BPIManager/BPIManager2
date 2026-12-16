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
  /** 右側（スマホでは下）に置く操作。モーダル等の付属物も children で渡せる */
  children?: ReactNode;
  as?: "div" | "section";
  className?: string;
}

/**
 * 設定画面の 1 項目。見出し・説明を左、操作を右に置き、スマホでは縦に積む。
 */
export default function SettingRow({
  title,
  description,
  icon: Icon,
  children,
  as,
  className,
  ...rest
}: SettingRowProps) {
  return (
    <DashCard
      as={as}
      className={cn(
        "flex flex-col gap-6 p-6 md:flex-row md:items-center md:justify-between",
        className,
      )}
      {...rest}
    >
      <div className="flex min-w-0 flex-col gap-1">
        <div className="flex items-center gap-2 text-bpim-primary">
          {Icon && <Icon className="h-4 w-4 shrink-0" aria-hidden />}
          <span className="text-sm font-bold">{title}</span>
        </div>
        {description && (
          <p className="text-xs leading-relaxed text-bpim-muted">
            {description}
          </p>
        )}
      </div>
      {children}
    </DashCard>
  );
}

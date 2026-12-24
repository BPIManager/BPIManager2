import { LucideIcon } from "lucide-react";
import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  rightElement?: React.ReactNode;
  /** スマホでも rightElement を見出しと同じ行に置く（短いボタン 1 つのとき） */
  inlineAction?: boolean;
}

export const PageHeader = ({
  title,
  description,
  icon: Icon,
  rightElement,
  inlineAction = false,
}: PageHeaderProps) => (
  <header className="mb-2 border-b border-bpim-border bg-bpim-bg">
    <div
      className={cn(
        "mx-auto flex w-full max-w-480 justify-between gap-3 px-3 sm:flex-row sm:items-end md:px-8 md:pt-8 md:pb-5 lg:px-16",
        inlineAction
          ? "flex-row items-center pt-4 pb-3"
          : "flex-col items-start pt-6 pb-4",
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-center gap-2">
          {Icon && (
            <Icon className="h-5 w-5 shrink-0 text-bpim-primary" aria-hidden />
          )}
          <h1 className="text-xl font-black text-bpim-text md:text-2xl">
            {title}
          </h1>
        </div>
        {description && (
          <p
            className={cn(
              "hidden max-w-2xl text-xs text-bpim-muted sm:block",
              Icon && "pl-7",
            )}
          >
            {description}
          </p>
        )}
      </div>

      {rightElement && <div className="shrink-0">{rightElement}</div>}
    </div>
  </header>
);

export const PageContainer = ({ children }: { children: ReactNode }) => (
  <div className="mx-auto w-full max-w-480 px-3 py-4 md:px-8 lg:px-16">
    {children}
  </div>
);

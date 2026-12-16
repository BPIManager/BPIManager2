import { LucideIcon } from "lucide-react";
import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  rightElement?: React.ReactNode;
}

export const PageHeader = ({
  title,
  description,
  icon: Icon,
  rightElement,
}: PageHeaderProps) => (
  <header className="mb-2 border-b border-bpim-border bg-bpim-bg">
    <div className="mx-auto flex w-full max-w-480 flex-col items-start justify-between gap-3 px-3 pt-6 pb-4 sm:flex-row sm:items-end md:px-8 md:pt-8 md:pb-5 lg:px-16">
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

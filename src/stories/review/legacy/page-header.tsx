import { LucideIcon } from "lucide-react";
import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import Text from "@/components/ui/complex/typography/text";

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
  <header className="relative mb-6 overflow-hidden border-b border-bpim-border bg-bpim-bg px-4 pt-8 pb-6 md:pt-12 md:pb-8">
    <div
      className="pointer-events-none absolute -top-[20%] -left-[10%] h-[150%] w-[40%] bg-bpim-primary-dim/15 blur-[120px]"
      aria-hidden="true"
    />

    <div className="mx-auto max-w-7xl">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div className="flex flex-1 flex-col gap-2">
          <div className="flex items-center gap-3">
            {Icon && (
              <div className="flex items-center justify-center rounded-lg border border-bpim-border bg-bpim-primary-dim p-2">
                <Icon className="h-6 w-6 text-bpim-primary" />
              </div>
            )}
            <Text
              variant="inherit"
              as="h1"
              className="text-3xl font-bold tracking-tight text-bpim-text leading-[1.1] md:text-4xl"
            >
              {title}
            </Text>
          </div>

          {description && (
            <Text
              variant="inherit"
              as="p"
              className={cn(
                "hidden text-base font-bold text-bpim-text/60 sm:block max-w-2xl",
                Icon ? "sm:pl-13" : "pl-0",
              )}
            >
              {description}
            </Text>
          )}
        </div>

        {rightElement && <div className="pb-1">{rightElement}</div>}
      </div>
    </div>
  </header>
);

export const PageContainer = ({ children }: { children: ReactNode }) => (
  <div className="mx-auto w-full max-w-480 px-3 py-4 md:px-8 lg:px-16">
    {children}
  </div>
);

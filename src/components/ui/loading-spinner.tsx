import { cn } from "@/lib/utils";
import { Inline } from "@/components/ui/complex/layout/layout";
import LoadingStatus from "@/components/ui/complex/status/loading-status";
import { useTranslation } from "@/hooks/common/useTranslation";

const sizeMap = {
  xs: "h-3 w-3",
  sm: "h-4 w-4",
  md: "h-5 w-5",
  lg: "h-8 w-8",
  xl: "h-10 w-10",
} as const;

interface LoadingSpinnerProps {
  size?: keyof typeof sizeMap;
  className?: string;
}

export function LoadingSpinner({
  size = "md",
  className,
}: LoadingSpinnerProps) {
  return (
    <div
      className={`${sizeMap[size]} border-2 border-zinc-200 dark:border-zinc-800 border-t-zinc-900 dark:border-t-zinc-50 rounded-full animate-spin ${className}`}
    />
  );
}

export function SectionLoader({
  className,
  size = "lg",
  color = "text-bpim-text",
}: {
  className?: string;
  size?: keyof typeof sizeMap;
  color?: string;
}) {
  const { t } = useTranslation();
  return (
    <LoadingStatus label={t("common.loading")} className={cn(className)} iconClassName={cn(sizeMap[size], color)} />
  );
}

export function PageLoader({ size = "xl" }: Pick<LoadingSpinnerProps, "size">) {
  return (
    <Inline asChild align="center" justify="center">
      <div className="h-[90vh] w-full">
        <LoadingSpinner size={size} className="text-bpim-text" />
      </div>
    </Inline>
  );
}

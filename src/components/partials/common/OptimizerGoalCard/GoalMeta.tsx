import { Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { OptimizeMemoResponse } from "@/hooks/analytics/useOptimizeMemo";

/** 目標の種別（自動生成・カスタム）と作成日 */
export const GoalMeta = ({
  memo,
}: {
  memo: Pick<OptimizeMemoResponse, "kind" | "createdAt">;
}) => {
  const { t } = useTranslation();
  const isAuto = memo.kind !== "custom";
  return (
    <div className="flex shrink-0 items-center gap-2">
      <Badge
        variant="secondary"
        className={cn(
          "shrink-0 text-xs",
          isAuto ? "bg-bpim-overlay" : "bg-bpim-primary/15 text-bpim-primary",
        )}
      >
        {isAuto
          ? t("optimizer.memo.kind.auto")
          : t("optimizer.memo.kind.custom")}
      </Badge>
      <span className="flex shrink-0 items-center gap-1 text-xs text-bpim-subtle">
        <Calendar className="h-3 w-3" aria-hidden />
        {new Date(memo.createdAt).toLocaleDateString()}
      </span>
    </div>
  );
};

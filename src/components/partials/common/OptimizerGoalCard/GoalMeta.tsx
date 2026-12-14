import { Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { OptimizeMemoResponse } from "@/hooks/analytics/useOptimizeMemo";
import { Inline } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

/** 目標の種別（自動生成・カスタム）と作成日 */
export const GoalMeta = ({
  memo,
}: {
  memo: Pick<OptimizeMemoResponse, "kind" | "createdAt">;
}) => {
  const { t } = useTranslation();
  const isAuto = memo.kind !== "custom";
  return (
    <Inline gap="md" align="center" noShrink>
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
      <Inline asChild align="center" gap="xs">
        <Text variant="inherit" size="xs" color="subtle" noShrink>
          <Calendar className="h-3 w-3" aria-hidden />
          {new Date(memo.createdAt).toLocaleDateString()}
        </Text>
      </Inline>
    </Inline>
  );
};

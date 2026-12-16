import { Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { OptimizeMemoResponse } from "@/hooks/analytics/useOptimizeMemo";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

/** 目標の種別（自動生成・カスタム）と作成日 */
export const GoalMeta = ({
  memo,
}: {
  memo: Pick<OptimizeMemoResponse, "kind" | "createdAt">;
}) => {
  const { t } = useTranslation();
  const isAuto = memo.kind !== "custom";
  return (
    <Flex shrink={0} align="center" gap={2}>
      <Box
        asChild
        shrink={0}
        fontSize="xs"
        bg={isAuto ? "bpim-overlay" : "bpim-primary/15"}
        color={isAuto ? undefined : "bpim-primary"}
      >
        <Badge variant="secondary">
          {isAuto
            ? t("optimizer.memo.kind.auto")
            : t("optimizer.memo.kind.custom")}
        </Badge>
      </Box>
      <Flex
        as="span"
        shrink={0}
        align="center"
        gap={1}
        fontSize="xs"
        color="bpim-subtle"
      >
        <Box as={Calendar} h={3} w={3} aria-hidden />
        {new Date(memo.createdAt).toLocaleDateString()}
      </Flex>
    </Flex>
  );
};

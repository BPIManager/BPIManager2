import { useState } from "react";
import { isSubmitKey } from "@/utils/common/isSubmitKey";
import { Check, Pencil, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { OptimizeMemoResponse } from "@/hooks/analytics/useOptimizeMemo";
import { useTranslation } from "@/hooks/common/useTranslation";
import { defaultGoalName, GOAL_NAME_MAX_LENGTH } from "@/utils/goals/name";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

/** 保存済みの名前。旧データ（名前なし）は作成時と同じ規則で補う */
export const goalDisplayName = (
  memo: Pick<
    OptimizeMemoResponse,
    "name" | "kind" | "targetBpi" | "reportData"
  >,
) =>
  memo.name ??
  defaultGoalName(
    memo.kind,
    memo.reportData.targetTotalBpi ?? memo.targetBpi,
    memo.reportData.steps.map((s) => s.title),
  );

/** 一覧の行などに出す、1行に収めた目標名 */
export const GoalName = ({
  memo,
}: {
  memo: Pick<
    OptimizeMemoResponse,
    "name" | "kind" | "targetBpi" | "reportData"
  >;
}) => (
  <Text minW={0} truncate textStyle="bodyStrong" tone="default">
    {goalDisplayName(memo)}
  </Text>
);

/** 詳細画面の見出し。鉛筆アイコンから名前を変更できる */
export const GoalNameEditor = ({
  memo,
  onRename,
}: {
  memo: OptimizeMemoResponse;
  onRename: (name: string) => Promise<void>;
}) => {
  const { t } = useTranslation();
  const [draft, setDraft] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  if (draft === null) {
    return (
      <Flex minW={0} align="center" gap={1}>
        <GoalName memo={memo} />
        <Box asChild shrink={0} h={7} w={7} tone="muted">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setDraft(goalDisplayName(memo))}
            aria-label={t("common.edit")}
          >
            <Box as={Pencil} h={3.5} w={3.5} />
          </Button>
        </Box>
      </Flex>
    );
  }

  const trimmed = draft.trim();
  const save = async () => {
    if (!trimmed) return;
    setIsSaving(true);
    try {
      if (trimmed !== goalDisplayName(memo)) await onRename(trimmed);
      setDraft(null);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Flex minW={0} flex={1} align="center" gap={1}>
      <Input
        autoFocus
        value={draft}
        maxLength={GOAL_NAME_MAX_LENGTH}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (isSubmitKey(e)) void save();
          if (e.key === "Escape") setDraft(null);
        }}
        aria-label={t("common.edit")}
      />
      <Box asChild shrink={0} h={7} w={7}>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => void save()}
          disabled={isSaving || !trimmed}
          aria-label={t("common.save")}
        >
          <Box as={Check} h={3.5} w={3.5} />
        </Button>
      </Box>
      <Box asChild shrink={0} h={7} w={7} tone="muted">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => setDraft(null)}
          aria-label={t("common.cancel")}
        >
          <Box as={X} h={3.5} w={3.5} />
        </Button>
      </Box>
    </Flex>
  );
};

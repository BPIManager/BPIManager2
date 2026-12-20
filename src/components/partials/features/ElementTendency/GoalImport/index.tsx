import { useState } from "react";
import { useRouter } from "next/router";
import { toast } from "sonner";
import { useUser } from "@/contexts/users/UserContext";
import { useBpiOptimizerMemos } from "@/hooks/analytics/useOptimizeMemo";
import { fetchCustomGoalPreview } from "@/services/swr/analytics";
import type { SongTendency } from "@/types/songs/tendency";
import {
  keepGoalOrigin,
  mergeGoalTargets,
  type GoalCandidate,
} from "@/utils/goals/tendencyGoal";
import GoalImportView, { NEW_GOAL } from "./ui";

/** はじめに選んでおく曲の数 */
const DEFAULT_COUNT = 10;

interface GoalImportProps {
  label: string;
  /** 新しい目標を作るときの名前 */
  goalName: string;
  candidates: GoalCandidate[];
  tendencies: Map<number, SongTendency>;
  onClose: () => void;
}

/** 傾向の曲を、予想スコアを目標にして「目標」へ追加する */
function GoalImport({
  label,
  goalName,
  candidates,
  tendencies,
  onClose,
}: GoalImportProps) {
  const router = useRouter();
  const { fbUser } = useUser();
  const { memos, saveMemo, updateMemo } = useBpiOptimizerMemos(
    fbUser?.uid,
    fbUser,
  );
  const [selected, setSelected] = useState(
    () => new Set(candidates.slice(0, DEFAULT_COUNT).map((c) => c.songId)),
  );
  const [goalId, setGoalId] = useState<string>(NEW_GOAL);
  const [isSaving, setIsSaving] = useState(false);

  const toggle = (songId: number) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (!next.delete(songId)) next.add(songId);
      return next;
    });

  const save = async () => {
    if (!fbUser || isSaving) return;
    setIsSaving(true);
    try {
      const added = candidates
        .filter((c) => selected.has(c.songId))
        .map(({ songId, toExScore }) => ({ songId, toExScore }));
      const memo = memos?.find((m) => m.reportId === goalId);
      const result = await fetchCustomGoalPreview(
        fbUser.uid,
        fbUser,
        memo ? mergeGoalTargets(memo.reportData.steps, added) : added,
      );
      if (memo)
        await updateMemo(
          memo.reportId,
          result.targetTotalBpi,
          keepGoalOrigin(result, memo.reportData),
          memo.kind,
        );
      else await saveMemo(result.targetTotalBpi, result, "custom", goalName);
      toast.success("目標に追加しました", {
        action: {
          label: "見る",
          onClick: () =>
            void router.push(
              memo ? `/optimizer/${memo.reportId}` : "/optimizer",
            ),
        },
      });
      onClose();
    } catch {
      toast.error("目標に追加できませんでした");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <GoalImportView
      label={label}
      candidates={candidates}
      tendencies={tendencies}
      selected={selected}
      onToggle={toggle}
      onSelect={(songs) => setSelected(new Set(songs.map((s) => s.songId)))}
      memos={memos ?? []}
      goalId={goalId}
      onGoalChange={setGoalId}
      isSaving={isSaving}
      onSave={() => void save()}
      onClose={onClose}
    />
  );
}

export default GoalImport;

"use client";

import { useEffect, useRef, useState } from "react";
import { useUser } from "@/contexts/users/UserContext";
import {
  useBpiOptimizerMemos,
  type OptimizeMemoResponse,
} from "@/hooks/analytics/useOptimizeMemo";
import { fetchCustomGoalPreview } from "@/services/swr/analytics";
import type { OptimizationResult } from "@/types/bpi-optimizer";
import { toast } from "sonner";
import { useTranslation } from "@/hooks/common/useTranslation";
import CustomGoalCreatorUi from "./ui";
import type { CustomGoalTargetInput } from "./SongTargetModal/types";

const CustomGoalCreator = ({
  currentScores,
  initialTargets,
  initialName,
  editingMemo,
  onBack,
  onSaved,
  onDirtyChange,
  onFooterStateChange,
}: {
  currentScores: Map<number, number | null>;
  /** 「曲目をインポート」で他ユーザーの共有reportIdから読み込んだ初期値。 */
  initialTargets?: CustomGoalTargetInput[];
  /** 傾向から作ったときの目標名。省略時は曲目から自動で付く */
  initialName?: string;
  /** 指定されている場合は新規保存ではなく、このメモを上書き更新する（編集モード）。 */
  editingMemo?: OptimizeMemoResponse | null;
  onBack: () => void;
  onSaved: () => void;
  /** 未保存の曲目が1つでもあるかを親へ伝える（離脱時の確認に使う）。 */
  onDirtyChange?: (isDirty: boolean) => void;
  /**
   * 保存ボタンをDrawer下部に固定表示するため、保存の実行可否・処理中フラグ・
   * 保存関数を親（Drawerのフッター）へ渡す。
   */
  onFooterStateChange?: (
    state: { canSave: boolean; isSaving: boolean; onSave: () => void } | null,
  ) => void;
}) => {
  const { t } = useTranslation();
  const { user, fbUser } = useUser();
  const { saveMemo, updateMemo, isSaving, isUpdating } = useBpiOptimizerMemos(
    user?.userId,
    fbUser,
  );

  const [targets, setTargets] = useState<CustomGoalTargetInput[]>(
    initialTargets ?? [],
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  // 取得結果は非同期コールバックでのみ更新し、表示用の preview / loading / error は現在の入力(key)から導く
  const [previewState, setPreviewState] = useState<{
    key: string;
    result: OptimizationResult | null;
    error: boolean;
  } | null>(null);
  const previewKey =
    user?.userId && targets.length > 0
      ? JSON.stringify(targets.map((t) => [t.songId, t.toExScore]))
      : null;
  // 入力と一致しない古い結果は表示に使わない
  const preview =
    previewKey && previewState?.key === previewKey
      ? previewState.result
      : null;
  const previewError =
    previewKey !== null &&
    previewState?.key === previewKey &&
    previewState.error;
  const isPreviewLoading =
    previewKey !== null && previewState?.key !== previewKey;

  useEffect(() => {
    if (!previewKey || !user?.userId) return;
    let cancelled = false;
    fetchCustomGoalPreview(
      user.userId,
      fbUser,
      targets.map((t) => ({ songId: t.songId, toExScore: t.toExScore })),
    )
      .then((result) => {
        if (!cancelled)
          setPreviewState({ key: previewKey, result, error: false });
      })
      .catch(() => {
        if (cancelled) return;
        setPreviewState({ key: previewKey, result: null, error: true });
        toast.error(t("optimizer.customGoal.previewFailed"));
      });
    return () => {
      cancelled = true;
    };
    // t()はcatch内でのみ使う（依存に含めると毎レンダー新しい関数参照になり無限リクエストの原因になる）
    // targets は previewKey から導かれるため、キーが変わったときだけ再取得する
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previewKey, user?.userId, fbUser]);

  useEffect(() => {
    onDirtyChange?.(targets.length > 0);
    // 離脱時にも「未保存の曲目は無い」ことを親へ伝える
    return () => onDirtyChange?.(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targets.length]);

  const handleAddClick = () => {
    setEditingIndex(null);
    setIsModalOpen(true);
  };

  const handleEditClick = (index: number) => {
    setEditingIndex(index);
    setIsModalOpen(true);
  };

  const handleRemove = (index: number) => {
    setTargets((prev) => prev.filter((_, i) => i !== index));
  };

  const handleConfirm = (target: CustomGoalTargetInput) => {
    setTargets((prev) => {
      if (editingIndex != null) {
        const next = [...prev];
        next[editingIndex] = target;
        return next;
      }
      // 同じ曲を再度追加した場合は上書きする
      const existingIndex = prev.findIndex((t) => t.songId === target.songId);
      if (existingIndex >= 0) {
        const next = [...prev];
        next[existingIndex] = target;
        return next;
      }
      return [...prev, target];
    });
    setIsModalOpen(false);
    setEditingIndex(null);
  };

  const handleSave = async () => {
    if (!preview) return;
    if (editingMemo) {
      await updateMemo(
        editingMemo.reportId,
        preview.targetTotalBpi,
        preview,
        editingMemo.kind,
      );
      toast.success(t("optimizer.customGoal.updated"));
    } else {
      await saveMemo(preview.targetTotalBpi, preview, "custom", initialName);
      toast.success(t("optimizer.customGoal.saved"));
    }
    onSaved();
  };

  const isSavingMemo = isSaving || isUpdating;

  // フッターへ渡すコールバックは最新のレンダーの値を参照させる。effect の依存には
  // 状態値のみを置き、親の再レンダーで effect が連鎖的に再実行されないようにする
  const handleSaveRef = useRef(handleSave);
  const footerStateChangeRef = useRef(onFooterStateChange);
  useEffect(() => {
    handleSaveRef.current = handleSave;
    footerStateChangeRef.current = onFooterStateChange;
  });
  useEffect(() => {
    footerStateChangeRef.current?.({
      canSave: !!preview && !isPreviewLoading,
      isSaving: isSavingMemo,
      onSave: () => handleSaveRef.current(),
    });
    return () => footerStateChangeRef.current?.(null);
  }, [preview, isPreviewLoading, isSavingMemo]);

  return (
    <CustomGoalCreatorUi
      targets={targets}
      currentScores={currentScores}
      isEditing={!!editingMemo}
      onBack={onBack}
      onAddClick={handleAddClick}
      onEditClick={handleEditClick}
      onRemove={handleRemove}
      isModalOpen={isModalOpen}
      editingTarget={editingIndex != null ? targets[editingIndex] : undefined}
      onModalClose={() => {
        setIsModalOpen(false);
        setEditingIndex(null);
      }}
      onModalConfirm={handleConfirm}
      preview={preview}
      isPreviewLoading={isPreviewLoading}
      previewError={previewError}
    />
  );
};

export default CustomGoalCreator;

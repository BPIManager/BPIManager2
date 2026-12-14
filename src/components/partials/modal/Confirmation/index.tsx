"use client";

import type { ReactNode } from "react";
import ConfirmDeleteDialog from "@/components/ui/complex/dialog/confirm-delete-dialog";
import { useTranslation } from "@/hooks/common/useTranslation";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  isDestructive?: boolean;
  isConfirmDisabled?: boolean;
  isLoading?: boolean;
}

export default function ActionConfirmDialog({ isOpen, onClose, onConfirm, title, description, confirmLabel, cancelLabel, isDestructive = false, isConfirmDisabled, isLoading }: Props) {
  const { t } = useTranslation();
  return <ConfirmDeleteDialog open={isOpen} onCancel={onClose} onConfirm={onConfirm} title={title} description={description} confirmLabel={confirmLabel ?? t("common.execute")} cancelLabel={cancelLabel ?? t("common.cancel")} destructive={isDestructive} confirmDisabled={isConfirmDisabled} pending={isLoading} />;
}

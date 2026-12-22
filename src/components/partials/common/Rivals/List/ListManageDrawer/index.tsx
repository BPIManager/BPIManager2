"use client";

import { useState } from "react";
import { isSubmitKey } from "@/utils/common/isSubmitKey";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFollowLists } from "@/hooks/users/useFollowLists";
import { useTranslation } from "@/hooks/common/useTranslation";
import ActionConfirmDialog from "@/components/ui/complex/overlay/action-confirm-dialog/action-confirm-dialog";
import ListManageDrawerRow from "./Row";
import EmptyState from "@/components/ui/complex/feedback/empty-state/empty-state";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

interface Props {
  userId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * フォローリストの作成・改名・削除を行う面。操作は常に本人のリストのみが対象。
 * isPublic は第三者への公開経路が無いためUIには出さない（DB・APIには温存済み）。
 */
const ListManageDrawer = ({ userId, open, onOpenChange }: Props) => {
  const { lists, createList, renameList, deleteList } = useFollowLists(userId);
  const { t } = useTranslation();
  const [newName, setNewName] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleCreate = async () => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    setIsCreating(true);
    try {
      await createList(trimmed, false);
      setNewName("");
    } catch {
      toast.error(t("rivals.list.updateFailed"));
    } finally {
      setIsCreating(false);
    }
  };

  const handleDelete = async () => {
    if (deleteTargetId === null) return;
    setIsDeleting(true);
    try {
      await deleteList(deleteTargetId);
      setDeleteTargetId(null);
    } catch {
      toast.error(t("rivals.list.updateFailed"));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <ResponsiveSheet
        open={open}
        onOpenChange={onOpenChange}
        title={t("rivals.list.manageTitle")}
        description={t("rivals.list.manageDesc")}
      >
        <Flex align="center" gap={2}>
          <Box asChild h={8} textStyle="body">
            <Input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder={t("rivals.list.createPlaceholder")}
              disabled={isCreating}
              onKeyDown={(e) => {
                if (isSubmitKey(e)) handleCreate();
              }}
            />
          </Box>
          <Button
            size="sm"
            onClick={handleCreate}
            disabled={isCreating || !newName.trim()}
          >
            <Box as={Plus} h={3.5} w={3.5} />
            {t("rivals.list.create")}
          </Button>
        </Flex>

        {lists.length === 0 ? (
          <EmptyState size="compact" title={t("rivals.list.empty")} />
        ) : (
          <Flex direction="col" gap={2}>
            {lists.map((list) => (
              <ListManageDrawerRow
                key={list.id}
                list={list}
                onRename={(name) => renameList(list.id, name)}
                onDelete={() => setDeleteTargetId(list.id)}
              />
            ))}
          </Flex>
        )}
      </ResponsiveSheet>

      <ActionConfirmDialog
        isOpen={deleteTargetId !== null}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={handleDelete}
        isLoading={isDeleting}
        title={t("rivals.list.deleteConfirmTitle")}
        description={t("rivals.list.deleteConfirmDesc")}
        confirmLabel={t("rivals.list.delete")}
        cancelLabel={t("rivals.list.cancel")}
        isDestructive
      />
    </>
  );
};

export default ListManageDrawer;

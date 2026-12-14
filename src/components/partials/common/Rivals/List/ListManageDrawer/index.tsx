"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFollowLists } from "@/hooks/users/useFollowLists";
import { useTranslation } from "@/hooks/common/useTranslation";
import ActionConfirmDialog from "@/components/partials/modal/Confirmation";
import ListManageDrawerRow from "./Row";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

interface Props {
  userId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * フォローリストの作成・改名・削除を行う Vaul ドロワー。操作は常に本人のリストのみが対象。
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
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>{t("rivals.list.manageTitle")}</DrawerTitle>
            <DrawerDescription>{t("rivals.list.manageDesc")}</DrawerDescription>
          </DrawerHeader>

          <Stack paddingTop="none" gap="xl" scrollable padding="xl">
            <Inline gap="md" align="center">
              <Input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder={t("rivals.list.createPlaceholder")}
                disabled={isCreating}
                className="h-8 text-xs"
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleCreate();
                }}
              />
              <Button
                size="sm"
                onClick={handleCreate}
                disabled={isCreating || !newName.trim()}
              >
                <Plus className="h-3.5 w-3.5" />
                {t("rivals.list.create")}
              </Button>
            </Inline>

            {lists.length === 0 ? (
              <Text paddingY="3xl" as="p" variant="muted" align="center">
                {t("rivals.list.empty")}
              </Text>
            ) : (
              <Stack gap="md">
                {lists.map((list) => (
                  <ListManageDrawerRow
                    key={list.id}
                    list={list}
                    onRename={(name) => renameList(list.id, name)}
                    onDelete={() => setDeleteTargetId(list.id)}
                  />
                ))}
              </Stack>
            )}
          </Stack>
        </DrawerContent>
      </Drawer>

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

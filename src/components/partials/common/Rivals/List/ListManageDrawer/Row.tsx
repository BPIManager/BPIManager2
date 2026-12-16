"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Pencil, Trash2, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { FollowListSummary } from "@/types/users/followList";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

interface Props {
  list: FollowListSummary;
  onRename: (name: string) => Promise<void>;
  onDelete: () => void;
}

const ListManageDrawerRow = ({ list, onRename, onDelete }: Props) => {
  const { t, tFormat } = useTranslation();
  const [isEditingName, setIsEditingName] = useState(false);
  const [draftName, setDraftName] = useState(list.name);
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveName = async () => {
    const trimmed = draftName.trim();
    if (!trimmed || trimmed === list.name) {
      setIsEditingName(false);
      setDraftName(list.name);
      return;
    }
    setIsSaving(true);
    try {
      await onRename(trimmed);
      setIsEditingName(false);
    } catch {
      toast.error(t("rivals.list.updateFailed"));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Flex
      align="center"
      justify="between"
      gap={3}
      rounded="lg"
      border
      borderColor="bpim-border"
      bg="bpim-surface-2/60"
      px={3}
      py={2}
    >
      <Flex minW={0} flex={1} align="center" gap={2}>
        {isEditingName ? (
          <>
            <Box asChild h={7} fontSize="xs">
              <Input
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                disabled={isSaving}
                autoFocus
              />
            </Box>
            <Button
              size="icon-xs"
              variant="ghost"
              onClick={handleSaveName}
              disabled={isSaving}
              aria-label={t("common.save")}
            >
              <Box as={Check} h={3.5} w={3.5} />
            </Button>
            <Button
              size="icon-xs"
              variant="ghost"
              onClick={() => {
                setIsEditingName(false);
                setDraftName(list.name);
              }}
              disabled={isSaving}
              aria-label={t("common.cancel")}
            >
              <Box as={X} h={3.5} w={3.5} />
            </Button>
          </>
        ) : (
          <>
            <Text truncate fontSize="sm" fontWeight="bold" color="bpim-text">
              {list.name}
            </Text>
            <Text shrink={0} fontSize="xs" color="bpim-muted">
              {tFormat("rivals.list.memberCount", { count: list.memberCount })}
            </Text>
            <Button
              size="icon-xs"
              variant="ghost"
              onClick={() => setIsEditingName(true)}
              aria-label={t("rivals.list.rename")}
            >
              <Box as={Pencil} h={3.5} w={3.5} />
            </Button>
          </>
        )}
      </Flex>

      <Flex shrink={0} align="center" gap={3}>
        <Box asChild color="bpim-danger" _hover={{ bg: "bpim-danger/10" }}>
          <Button
            size="icon-xs"
            variant="ghost"
            onClick={onDelete}
            aria-label={t("rivals.list.delete")}
          >
            <Box as={Trash2} h={3.5} w={3.5} />
          </Button>
        </Box>
      </Flex>
    </Flex>
  );
};

export default ListManageDrawerRow;

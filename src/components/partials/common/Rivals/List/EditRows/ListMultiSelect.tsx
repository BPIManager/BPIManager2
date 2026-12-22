"use client";

import { useState } from "react";
import { isSubmitKey } from "@/utils/common/isSubmitKey";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { ChevronDown, Plus } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { FollowListSummary } from "@/types/users/followList";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import Surface from "@/components/ui/complex/layout/surface/surface";

interface Props {
  lists: FollowListSummary[];
  selectedListIds: number[];
  onToggle: (listId: number) => void;
  onCreateList: (name: string) => Promise<void>;
  disabled?: boolean;
}

/**
 * フォロー中ユーザー1人を複数リストへ所属させるチェックボックス式ドロップダウン。
 * Radix の Select は独自のチェック項目で位置計算が破綻するため、位置計算に依存しない Popover で実装する。
 */
const ListMultiSelect = ({
  lists,
  selectedListIds,
  onToggle,
  onCreateList,
  disabled,
}: Props) => {
  const { t, tFormat } = useTranslation();
  const [open, setOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const label =
    selectedListIds.length === 0
      ? t("rivals.list.unclassified")
      : selectedListIds.length === 1
        ? (lists.find((l) => l.id === selectedListIds[0])?.name ??
          tFormat("rivals.list.selectedCount", { count: 1 }))
        : tFormat("rivals.list.selectedCount", {
            count: selectedListIds.length,
          });

  const handleCreate = async () => {
    const trimmed = newName.trim();
    if (!trimmed || isCreating) return;
    setIsCreating(true);
    try {
      await onCreateList(trimmed);
      setNewName("");
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Box
          asChild
          h={8}
          w={40}
          justify="between"
          textStyle="body"
          tone="default"
        >
          <Button type="button" variant="outline" size="sm" disabled={disabled}>
            <Text truncate>{label}</Text>
            <Box as={ChevronDown} h={3.5} w={3.5} shrink={0} tone="muted" />
          </Button>
        </Box>
      </PopoverTrigger>
      <Box asChild w={48} pad="xs">
        <PopoverContent align="end">
          {lists.length === 0 ? (
            <Box pad="sm" textStyle="body" tone="muted">
              {t("rivals.list.empty")}
            </Box>
          ) : (
            <Flex direction="col" gap={0.5}>
              {lists.map((list) => {
                const checked = selectedListIds.includes(list.id);
                return (
                  <Surface
                    display="flex"
                    variant="ghost"
                    padding="sm"
                    interactive
                    as="button"
                    key={list.id}
                    type="button"
                    onClick={() => onToggle(list.id)}
                    w="full"
                    align="center"
                    gap={2}
                    textAlign="left"
                    textStyle="body"
                    tone="default"
                  >
                    <Box asChild pointerEvents="none">
                      <Checkbox checked={checked} />
                    </Box>
                    <Text truncate>{list.name}</Text>
                  </Surface>
                );
              })}
            </Flex>
          )}

          {lists.length > 0 && (
            <Box asChild my={1}>
              <Separator />
            </Box>
          )}

          <Flex align="center" gap={1.5} pad="xs">
            <Box asChild h={7} textStyle="body">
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
              type="button"
              size="icon-sm"
              onClick={handleCreate}
              disabled={isCreating || !newName.trim()}
              aria-label={t("rivals.list.create")}
            >
              <Box as={Plus} h={3.5} w={3.5} />
            </Button>
          </Flex>
        </PopoverContent>
      </Box>
    </Popover>
  );
};

export default ListMultiSelect;

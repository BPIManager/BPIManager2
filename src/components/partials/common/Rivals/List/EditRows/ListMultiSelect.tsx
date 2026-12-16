"use client";

import { useState } from "react";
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
          borderColor="bpim-border"
          bg="bpim-bg/20"
          fontSize="xs"
          fontWeight="normal"
          color="bpim-text"
        >
          <Button type="button" variant="outline" size="sm" disabled={disabled}>
            <Text truncate>{label}</Text>
            <Box
              as={ChevronDown}
              h={3.5}
              w={3.5}
              shrink={0}
              color="bpim-muted"
            />
          </Button>
        </Box>
      </PopoverTrigger>
      <Box asChild w={48} borderColor="bpim-border" bg="bpim-bg" p={1}>
        <PopoverContent align="end">
          {lists.length === 0 ? (
            <Box px={2} py={1.5} fontSize="xs" color="bpim-muted">
              {t("rivals.list.empty")}
            </Box>
          ) : (
            <Flex direction="col" gap={0.5}>
              {lists.map((list) => {
                const checked = selectedListIds.includes(list.id);
                return (
                  <Flex
                    as="button"
                    key={list.id}
                    type="button"
                    onClick={() => onToggle(list.id)}
                    w="full"
                    align="center"
                    gap={2}
                    rounded="md"
                    px={2}
                    py={1.5}
                    textAlign="left"
                    fontSize="xs"
                    color="bpim-text"
                    _hover={{ bg: "bpim-overlay" }}
                  >
                    <Box asChild pointerEvents="none">
                      <Checkbox checked={checked} />
                    </Box>
                    <Text truncate>{list.name}</Text>
                  </Flex>
                );
              })}
            </Flex>
          )}

          {lists.length > 0 && (
            <Box asChild my={1}>
              <Separator />
            </Box>
          )}

          <Flex align="center" gap={1.5} p={1}>
            <Box asChild h={7} fontSize="xs">
              <Input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder={t("rivals.list.createPlaceholder")}
                disabled={isCreating}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleCreate();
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

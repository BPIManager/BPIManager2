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
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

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
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled}
          borderColor="default"
          background="background-faint"
          textWeight="normal"
          foreground="text"
          height="8"
          width="40"
          justify="between"
        >
          <Text as="span" variant="inherit" truncate>
            {label}
          </Text>
          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-bpim-muted" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-48 border-bpim-border bg-bpim-bg p-1"
      >
        {lists.length === 0 ? (
          <Text paddingX="md" paddingY="sm" as="div" variant="supporting">
            {t("rivals.list.empty")}
          </Text>
        ) : (
          <Stack gap="micro">
            {lists.map((list) => {
              const checked = selectedListIds.includes(list.id);
              return (
                <Button
                  variant="unstyled"
                  key={list.id}
                  type="button"
                  onClick={() => onToggle(list.id)}
                  textSize="xs"
                  foreground="text"
                  hoverBackground="overlay-base"
                  display="flex"
                  align="center"
                  gap="md"
                  paddingX="md"
                  paddingY="sm"
                  textAlign="left"
                  fullWidth
                >
                  <Checkbox checked={checked} className="pointer-events-none" />
                  <Text as="span" variant="inherit" truncate>
                    {list.name}
                  </Text>
                </Button>
              );
            })}
          </Stack>
        )}

        {lists.length > 0 && <Separator className="my-1" />}

        <Inline gap="sm" align="center" padding="xs">
          <Input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder={t("rivals.list.createPlaceholder")}
            disabled={isCreating}
            className="h-7 text-xs"
            onKeyDown={(e) => {
              if (e.key === "Enter") handleCreate();
            }}
          />
          <Button
            type="button"
            size="icon-sm"
            onClick={handleCreate}
            disabled={isCreating || !newName.trim()}
            aria-label={t("rivals.list.create")}
          >
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </Inline>
      </PopoverContent>
    </Popover>
  );
};

export default ListMultiSelect;

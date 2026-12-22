import { Badge } from "@/components/ui/badge";
import { isSubmitKey } from "@/utils/common/isSubmitKey";
import { useState } from "react";
import { Check, Pencil, Trash2, X } from "lucide-react";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { SavedComparison } from "@/types/analytics/saved";
import EmptyState from "@/components/ui/complex/feedback/empty-state/empty-state";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

const NAME_MAX_LENGTH = 50;

export const SaveComparisonDialog = ({
  isOpen,
  defaultName,
  isSaving,
  onSave,
  onClose,
}: {
  isOpen: boolean;
  defaultName: string;
  isSaving: boolean;
  onSave: (name: string) => void;
  onClose: () => void;
}) => {
  const { t } = useTranslation();
  const [name, setName] = useState(defaultName);
  const trimmed = name.trim();

  return (
    <ResponsiveSheet
      size="sm"
      open={isOpen}
      onOpenChange={(open) => !open && onClose()}
      title={t("analytics.saved.saveTitle")}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Box asChild textStyle="strong" tone="onAccent">
            <Button
              disabled={!trimmed || isSaving}
              onClick={() => onSave(trimmed)}
            >
              {t("analytics.saved.save")}
            </Button>
          </Box>
        </>
      }
    >
      <Flex direction="col" gap={2}>
        <Input
          value={name}
          maxLength={NAME_MAX_LENGTH}
          placeholder={t("analytics.saved.namePlaceholder")}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (isSubmitKey(e) && trimmed && !isSaving) onSave(trimmed);
          }}
          autoFocus
        />
        <Text as="p" textStyle="body" tone="muted">
          {t("analytics.saved.conditionOnly")}
        </Text>
      </Flex>
    </ResponsiveSheet>
  );
};

const SavedRow = ({
  item,
  onLoad,
  onRename,
  onDelete,
}: {
  item: SavedComparison;
  onLoad: () => void;
  onRename: (name: string) => void;
  onDelete: () => void;
}) => {
  const { t } = useTranslation();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(item.name);
  const accessibleCount = item.targets.filter((x) => x.accessible).length;
  const submitRename = () => {
    const trimmed = name.trim();
    if (trimmed && trimmed !== item.name) onRename(trimmed);
    setEditing(false);
  };

  return (
    <Surface display="flex" padding="md" direction="col" gap={2}>
      <Flex align="center" gap={2}>
        {editing ? (
          <>
            <Input
              value={name}
              maxLength={NAME_MAX_LENGTH}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => isSubmitKey(e) && submitRename()}
              autoFocus
            />
            <Button
              size="icon-sm"
              variant="ghost"
              onClick={submitRename}
              aria-label={t("common.save")}
            >
              <Check />
            </Button>
            <Button
              size="icon-sm"
              variant="ghost"
              onClick={() => {
                setName(item.name);
                setEditing(false);
              }}
              aria-label={t("common.cancel")}
            >
              <X />
            </Button>
          </>
        ) : (
          <>
            <Text minW={0} flex={1} truncate textStyle="heading" tone="default">
              {item.name}
            </Text>
            <Button
              size="icon-sm"
              variant="ghost"
              onClick={() => {
                setName(item.name);
                setEditing(true);
              }}
              aria-label={t("analytics.saved.rename")}
            >
              <Pencil />
            </Button>
            <Button
              size="icon-sm"
              variant="ghost"
              onClick={onDelete}
              aria-label={t("analytics.saved.delete")}
            >
              <Trash2 />
            </Button>
          </>
        )}
      </Flex>
      <Flex wrap="wrap" align="center" gap={1.5}>
        {item.targets.map((target, i) => (
          <Badge
            key={`${target.kind}-${target.param ?? ""}-${i}`}
            variant={target.accessible ? "outline" : "danger"}
          >
            {target.accessible
              ? target.label
              : t("analytics.saved.inaccessible")}
          </Badge>
        ))}
      </Flex>
      <Flex justify="end">
        <Box asChild textStyle="strong" tone="onAccent">
          <Button size="sm" disabled={accessibleCount === 0} onClick={onLoad}>
            {t("analytics.saved.load")}
          </Button>
        </Box>
      </Flex>
    </Surface>
  );
};

export const SavedComparisonsDialog = ({
  isOpen,
  comparisons,
  isLoading,
  onLoad,
  onRename,
  onDelete,
  onClose,
}: {
  isOpen: boolean;
  comparisons: SavedComparison[];
  isLoading: boolean;
  onLoad: (item: SavedComparison) => void;
  onRename: (id: number, name: string) => void;
  onDelete: (id: number) => void;
  onClose: () => void;
}) => {
  const { t } = useTranslation();
  return (
    <ResponsiveSheet
      open={isOpen}
      onOpenChange={(open) => !open && onClose()}
      title={t("analytics.saved.listTitle")}
    >
      <Flex maxH={96} direction="col" gap={3} overflowY="auto">
        {isLoading ? null : comparisons.length === 0 ? (
          <EmptyState size="compact" title={t("analytics.saved.empty")} />
        ) : (
          comparisons.map((item) => (
            <SavedRow
              key={item.id}
              item={item}
              onLoad={() => onLoad(item)}
              onRename={(name) => onRename(item.id, name)}
              onDelete={() => onDelete(item.id)}
            />
          ))
        )}
      </Flex>
    </ResponsiveSheet>
  );
};

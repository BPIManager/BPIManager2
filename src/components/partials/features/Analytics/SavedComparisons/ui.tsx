import { useState } from "react";
import { Check, Pencil, Trash2, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { SavedComparison } from "@/types/analytics/saved";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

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
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>{t("analytics.saved.saveTitle")}</DialogTitle>
        </DialogHeader>
        <Stack gap="md">
          <Input
            value={name}
            maxLength={NAME_MAX_LENGTH}
            placeholder={t("analytics.saved.namePlaceholder")}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && trimmed && !isSaving) onSave(trimmed);
            }}
            autoFocus
          />
          <Text as="p" variant="supporting">
            {t("analytics.saved.conditionOnly")}
          </Text>
        </Stack>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button
            variant="primary"
            disabled={!trimmed || isSaving}
            onClick={() => onSave(trimmed)}
            weight="bold"
          >
            {t("analytics.saved.save")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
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
    <Stack gap="md" radius="lg" border="default" surface="subtle" padding="lg">
      <Inline gap="md" align="center">
        {editing ? (
          <>
            <Input
              value={name}
              maxLength={NAME_MAX_LENGTH}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submitRename()}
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
              onClick={() => setEditing(false)}
              aria-label={t("common.cancel")}
            >
              <X />
            </Button>
          </>
        ) : (
          <>
            <Text grow variant="strong" minWidth="0" truncate>
              {item.name}
            </Text>
            <Button
              size="icon-sm"
              variant="ghost"
              onClick={() => setEditing(true)}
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
      </Inline>
      <Inline gap="sm" wrap align="center">
        {item.targets.map((target, i) => (
          <Text
            variant="inherit"
            as="span"
            key={`${target.kind}-${target.param ?? ""}-${i}`}
            className={
              target.accessible
                ? "rounded-full border border-bpim-border px-2 py-0.5 text-xs text-bpim-text"
                : "rounded-full border border-bpim-danger/40 px-2 py-0.5 text-xs text-bpim-danger"
            }
          >
            {target.accessible
              ? target.label
              : t("analytics.saved.inaccessible")}
          </Text>
        ))}
      </Inline>
      <Inline gap="none" align="stretch" justify="end">
        <Button
          size="sm"
          variant="primary"
          disabled={accessibleCount === 0}
          onClick={onLoad}
          weight="bold"
        >
          {t("analytics.saved.load")}
        </Button>
      </Inline>
    </Stack>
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
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t("analytics.saved.listTitle")}</DialogTitle>
        </DialogHeader>
        <Stack maxHeight="96" gap="lg" scrollable>
          {isLoading ? null : comparisons.length === 0 ? (
            <Text paddingY="3xl" as="p" variant="muted" align="center">
              {t("analytics.saved.empty")}
            </Text>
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
        </Stack>
      </DialogContent>
    </Dialog>
  );
};

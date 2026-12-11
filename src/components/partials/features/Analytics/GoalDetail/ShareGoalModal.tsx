import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { useTranslation } from "@/hooks/common/useTranslation";

/** reportIdをコピーして他ユーザーに共有するためのモーダル（曲目のインポートに使う）。 */
export const ShareGoalModal = ({
  reportId,
  isOpen,
  onClose,
}: {
  reportId: string;
  isOpen: boolean;
  onClose: () => void;
}) => {
  const { t } = useTranslation();
  const [copied, setCopied] = useState<"id" | "link" | null>(null);

  const handleCopy = async (kind: "id" | "link") => {
    try {
      await navigator.clipboard.writeText(
        kind === "id"
          ? reportId
          : `${window.location.origin}/optimizer?goal=${reportId}`,
      );
      setCopied(kind);
    } catch {
      setCopied(null);
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          setCopied(null);
          onClose();
        }
      }}
    >
      <DialogContent className="max-w-[90vw] sm:max-w-md border-bpim-border bg-bpim-bg">
        <DialogHeader>
          <DialogTitle>{t("optimizer.memo.shareTitle")}</DialogTitle>
        </DialogHeader>
        <p className="text-xs leading-relaxed text-bpim-muted">
          {t("optimizer.memo.shareDesc")}
        </p>
        <div className="flex min-w-0 items-center gap-2 rounded-lg border border-bpim-border bg-bpim-surface p-2">
          <code className="min-w-0 flex-1 truncate font-mono text-xs text-bpim-text">
            {reportId}
          </code>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="shrink-0 gap-1.5"
            onClick={() => handleCopy("id")}
          >
            {copied === "id" ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copied === "id"
              ? t("optimizer.memo.copied")
              : t("optimizer.memo.copy")}
          </Button>
        </div>
        <Button
          type="button"
          variant="outline"
          className="gap-1.5"
          onClick={() => handleCopy("link")}
        >
          {copied === "link" ? (
            <Check className="h-3.5 w-3.5" />
          ) : (
            <Copy className="h-3.5 w-3.5" />
          )}
          {copied === "link"
            ? t("optimizer.memo.copied")
            : t("optimizer.memo.copyLink")}
        </Button>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>
            {t("optimizer.customGoal.cancel")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

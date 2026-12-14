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
import Text from "@/components/ui/complex/typography/text";
import { Inline } from "@/components/ui/complex/layout/layout";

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
        <Text as="p" variant="supporting-relaxed">
          {t("optimizer.memo.shareDesc")}
        </Text>
        <Inline
          gap="md"
          align="center"
          minWidth="0"
          radius="lg"
          border="default"
          surface="base"
          padding="md"
        >
          <Text
            grow
            variant="inherit"
            as="code"
            size="xs"
            color="text"
            family="mono"
            minWidth="0"
            truncate
          >
            {reportId}
          </Text>
          <Button
            type="button"
            size="sm"
            variant="outline"
            noShrink
            gap="sm"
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
        </Inline>
        <Button
          type="button"
          variant="outline"
          gap="sm"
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

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import Text from "@/components/ui/complex/typography/text";
import { useState, type RefObject } from "react";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

interface ShareTarget {
  elements: {
    summary?: RefObject<HTMLElement | null>;
    ranking?: RefObject<HTMLElement | null>;
    list?: RefObject<HTMLElement | null>;
  };
  shareData: { bpi: number; diff: number; rank: number; updateCount: number };
}

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  target: ShareTarget;
  onShare: (
    element: HTMLElement | null,
    text: string,
    width?: number,
  ) => Promise<boolean>;
  isSharing: boolean;
  /** 選択された共有種別が変わるたびに通知する。呼び出し元がタブ切り替え等の表示側の関心事を判断する */
  onShareTypeChange?: (shareType: string) => void;
}

const ShareResultModal = ({
  isOpen,
  onClose,
  target,
  onShare,
  isSharing,
  onShareTypeChange,
}: ShareModalProps) => {
  const { t } = useTranslation();
  const [shareType, setShareType] = useState("summary");

  const handleExecute = async () => {
    const { elements, shareData } = target;
    const el =
      shareType === "summary"
        ? (elements.summary?.current ?? null)
        : shareType === "ranking"
          ? (elements.ranking?.current ?? null)
          : (elements.list?.current ?? null);
    if (!el) return;
    const text = `${t("share.tweet.header")}\n${t("share.tweet.updateCount")}${shareData.updateCount}${t("share.tweet.countUnit")}\n\n${t("share.tweet.totalBpi")} ${shareData.bpi.toFixed(2)} (${shareData.diff >= 0 ? "+" : ""}${shareData.diff.toFixed(2)})\n${t("share.tweet.estimatedRank")} ${shareData.rank.toLocaleString()}${t("share.tweet.rankUnit")} #BPIM2 #IIDX\n${window.location.href}`;
    if (await onShare(el, text)) onClose();
  };

  const options = [
    {
      id: "summary",
      label: t("share.option.summary.label"),
      desc: t("share.option.summary.desc"),
    },
    {
      id: "ranking",
      label: t("share.option.ranking.label"),
      desc: t("share.option.ranking.desc"),
    },
    {
      id: "list",
      label: t("share.option.list.label"),
      desc: t("share.option.list.desc"),
    },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-sm border-bpim-border bg-bpim-bg text-bpim-text shadow-2xl rounded-2xl">
        <DialogHeader className="border-b border-bpim-border pb-4">
          <DialogTitle className="text-lg font-bold">
            {t("share.title")}
          </DialogTitle>
        </DialogHeader>

        <Stack gap="xl" paddingY="xl">
          <Text as="p" variant="field-hint" leading="relaxed">
            {t("share.description")}
          </Text>

          <RadioGroup
            value={shareType}
            onValueChange={(val) => {
              setShareType(val);
              onShareTypeChange?.(val);
            }}
            className="flex flex-col gap-4"
          >
            {options.map((opt) => (
              <Inline
                key={opt.id}
                transition="colors"
                hoverBackground="overlay-base"
                gap="lg"
                gapX="md"
                align="start"
                radius="lg"
                border="default"
                surface="subtle"
                padding="lg"
              >
                <RadioGroupItem
                  value={opt.id}
                  id={opt.id}
                  className="mt-1 border-bpim-primary text-bpim-text"
                />
                <Stack asChild gap="xs" align="start">
                  <Text as="label" htmlFor={opt.id} cursor="pointer">
                    <Text variant="strong">{opt.label}</Text>
                    <Text variant="caption" leading="tight">
                      {opt.desc}
                    </Text>
                  </Text>
                </Stack>
              </Inline>
            ))}
          </RadioGroup>
        </Stack>

        <DialogFooter className="flex gap-2">
          <Button
            variant="ghost"
            onClick={onClose}
            disabled={isSharing}
            foreground="muted"
            grow
          >
            {t("common.cancel")}
          </Button>
          <Button
            variant="primary"
            disabled={isSharing}
            onClick={handleExecute}
            grow
            weight="bold"
          >
            {isSharing ? <LoadingSpinner size="sm" className="mr-2" /> : null}
            {isSharing ? t("share.processing") : t("share.share")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ShareResultModal;

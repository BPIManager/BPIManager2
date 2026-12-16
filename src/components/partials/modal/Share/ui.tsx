import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useState, type RefObject } from "react";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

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
    <ResponsiveSheet
      size="sm"
      open={isOpen}
      onOpenChange={(open) => !open && onClose()}
      title={t("share.title")}
      footer={
        <>
          <Box asChild flex={1} color="bpim-muted">
            <Button variant="ghost" onClick={onClose} disabled={isSharing}>
              {t("common.cancel")}
            </Button>
          </Box>
          <Box
            asChild
            flex={1}
            bg="bpim-primary"
            fontWeight="bold"
            _hover={{ bg: "bpim-primary" }}
          >
            <Button disabled={isSharing} onClick={handleExecute}>
              {isSharing ? (
                <Box asChild mr={2}>
                  <LoadingSpinner size="sm" />
                </Box>
              ) : null}
              {isSharing ? t("share.processing") : t("share.share")}
            </Button>
          </Box>
        </>
      }
    >
      <Flex py={4} direction="col" gap={4}>
        <Text as="p" fontSize="xs" leading="relaxed" color="bpim-muted">
          {t("share.description")}
        </Text>

        <Flex asChild direction="col" gap={4}>
          <RadioGroup
            value={shareType}
            onValueChange={(val) => {
              setShareType(val);
              onShareTypeChange?.(val);
            }}
          >
            {options.map((opt) => (
              <Flex
                key={opt.id}
                align="start"
                gap={5}
                rounded="lg"
                border
                borderColor="bpim-border"
                bg="bpim-surface-2/60"
                p={3}
                transition="colors"
                _hover={{ bg: "bpim-overlay" }}
              >
                <Box
                  asChild
                  mt={1}
                  borderColor="bpim-primary"
                  color="bpim-text"
                >
                  <RadioGroupItem value={opt.id} id={opt.id} />
                </Box>
                <Flex
                  asChild
                  direction="col"
                  gap={1}
                  cursor="pointer"
                  align="start"
                >
                  <Label htmlFor={opt.id}>
                    <Text fontSize="sm" fontWeight="bold" color="bpim-text">
                      {opt.label}
                    </Text>
                    <Text fontSize="2xs" color="bpim-muted" leading="tight">
                      {opt.desc}
                    </Text>
                  </Label>
                </Flex>
              </Flex>
            ))}
          </RadioGroup>
        </Flex>
      </Flex>
    </ResponsiveSheet>
  );
};

export default ShareResultModal;

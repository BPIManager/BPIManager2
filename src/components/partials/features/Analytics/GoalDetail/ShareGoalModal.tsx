import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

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
    <ResponsiveSheet
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          setCopied(null);
          onClose();
        }
      }}
      title={t("optimizer.memo.shareTitle")}
      description={t("optimizer.memo.shareDesc")}
      footer={
        <Button variant="ghost" onClick={onClose}>
          {t("optimizer.customGoal.cancel")}
        </Button>
      }
    >
      <Flex
        minW={0}
        align="center"
        gap={2}
        rounded="lg"
        border
        borderColor="bpim-border"
        bg="bpim-surface"
        p={2}
      >
        <Text
          as="code"
          minW={0}
          flex={1}
          truncate
          fontFamily="mono"
          fontSize="xs"
          color="bpim-text"
        >
          {reportId}
        </Text>
        <Box asChild shrink={0} gap={1.5}>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => handleCopy("id")}
          >
            {copied === "id" ? (
              <Box as={Check} h={3.5} w={3.5} />
            ) : (
              <Box as={Copy} h={3.5} w={3.5} />
            )}
            {copied === "id"
              ? t("optimizer.memo.copied")
              : t("optimizer.memo.copy")}
          </Button>
        </Box>
      </Flex>
      <Box asChild gap={1.5}>
        <Button
          type="button"
          variant="outline"
          onClick={() => handleCopy("link")}
        >
          {copied === "link" ? (
            <Box as={Check} h={3.5} w={3.5} />
          ) : (
            <Box as={Copy} h={3.5} w={3.5} />
          )}
          {copied === "link"
            ? t("optimizer.memo.copied")
            : t("optimizer.memo.copyLink")}
        </Button>
      </Box>
    </ResponsiveSheet>
  );
};

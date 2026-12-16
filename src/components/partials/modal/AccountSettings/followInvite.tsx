"use client";

import { useState } from "react";
import { useFollowInvite } from "@/hooks/users/useFollowInvite";
import ActionConfirmDialog from "@/components/ui/complex/overlay/action-confirm-dialog/action-confirm-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Copy, RefreshCw } from "lucide-react";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

/**
 * 非公開設定中のみ表示する、フォロー招待URLの発行・再発行セクション。プロフィール公開トグルの直下に置き、表示可否は呼び出し元が判断する。
 */
export default function FollowInviteSection() {
  const { token, regenerate, isLoading } = useFollowInvite();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const { t } = useTranslation();

  const inviteUrl = token
    ? `${typeof window !== "undefined" ? window.location.origin : ""}/invite/${token}`
    : "";

  const executeGenerate = async () => {
    try {
      await regenerate();
      toast.success(t("settings.followInvite.issued"));
      setIsConfirmOpen(false);
    } catch {
      toast.error(t("settings.followInvite.failed"));
    }
  };

  const handleGenerateClick = () => {
    if (token) {
      setIsConfirmOpen(true);
    } else {
      executeGenerate();
    }
  };

  const copyToClipboard = async () => {
    if (!inviteUrl) return;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      toast.success(t("settings.followInvite.copied"));
    } catch {
      toast.error(t("settings.followInvite.copyFailed"));
    }
  };

  return (
    <Flex
      direction="col"
      gap={3}
      rounded="xl"
      border
      borderColor="bpim-border"
      bg="bpim-surface-2/60"
      p={4}
    >
      <Flex direction="col" gap={1}>
        <Text as="p" fontSize="xs" fontWeight="bold" color="bpim-muted">
          {t("settings.followInvite.title")}
        </Text>
        <Text as="p" fontSize="xs" color="bpim-muted">
          {t("settings.followInvite.desc")}
        </Text>
      </Flex>

      <Flex align="center">
        <Box
          asChild
          h={9}
          flex={1}
          roundedR="none"
          borderColor="bpim-border"
          bg="bpim-bg/40"
          fontFamily="mono"
          fontSize="xs"
          _focusVisible={{ ring: 0 }}
        >
          <Input
            value={inviteUrl}
            placeholder={
              isLoading ? "Loading..." : t("settings.followInvite.notIssued")
            }
            readOnly
          />
        </Box>
        {token && (
          <Box
            asChild
            h={9}
            rounded="none"
            borderY
            borderColor="bpim-border"
            px={3}
            _hover={{ bg: "bpim-overlay" }}
          >
            <Button
              type="button"
              variant="secondary"
              aria-label={t("settings.followInvite.copy")}
              onClick={copyToClipboard}
            >
              <Box as={Copy} h={4} w={4} />
            </Button>
          </Box>
        )}
        <Box
          asChild
          h={9}
          shrink={0}
          roundedL="none"
          px={4}
          fontSize="xs"
          fontWeight="bold"
        >
          <Button
            type="button"
            disabled={isLoading}
            onClick={handleGenerateClick}
          >
            {isLoading ? (
              <LoadingSpinner size="sm" />
            ) : token ? (
              <Box as={RefreshCw} mr={1} h={3} w={3} />
            ) : (
              t("settings.followInvite.issue")
            )}
            {token && t("settings.followInvite.reissue")}
          </Button>
        </Box>
      </Flex>

      <ActionConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={executeGenerate}
        isLoading={isLoading}
        title={t("settings.followInvite.dialogTitle")}
        description={t("settings.followInvite.dialogDesc")}
        confirmLabel={t("common.reissue")}
        isDestructive
      />
    </Flex>
  );
}

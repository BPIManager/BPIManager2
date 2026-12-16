"use client";

import { useState } from "react";
import { useFollowInvite } from "@/hooks/users/useFollowInvite";
import ActionConfirmDialog from "@/components/ui/complex/overlay/action-confirm-dialog/action-confirm-dialog";
import { toast } from "sonner";
import { RefreshCw } from "lucide-react";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useTranslation } from "@/hooks/common/useTranslation";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";
import CopyField from "@/components/ui/complex/form/copy-field/copy-field";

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
    <Surface display="flex" padding="lg" direction="col" gap={3}>
      <Flex direction="col" gap={1}>
        <Text as="p" textStyle="bodyStrong" tone="muted">
          {t("settings.followInvite.title")}
        </Text>
        <Text as="p" textStyle="body" tone="muted">
          {t("settings.followInvite.desc")}
        </Text>
      </Flex>

      <CopyField
        value={inviteUrl}
        placeholder={
          isLoading ? "Loading..." : t("settings.followInvite.notIssued")
        }
        onCopy={token ? copyToClipboard : undefined}
        copyLabel={t("settings.followInvite.copy")}
        actionDisabled={isLoading}
        onAction={handleGenerateClick}
        action={
          isLoading ? (
            <LoadingSpinner size="sm" />
          ) : token ? (
            <>
              <RefreshCw aria-hidden />
              {t("settings.followInvite.reissue")}
            </>
          ) : (
            t("settings.followInvite.issue")
          )
        }
      />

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
    </Surface>
  );
}

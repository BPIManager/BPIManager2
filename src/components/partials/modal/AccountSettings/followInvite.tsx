"use client";

import { useState } from "react";
import { useFollowInvite } from "@/hooks/users/useFollowInvite";
import ActionConfirmDialog from "@/components/partials/modal/Confirmation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Copy, RefreshCw } from "lucide-react";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import Text from "@/components/ui/complex/typography/text";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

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
    <Stack
      surface="subtle"
      padding="xl"
      radius="card"
      border="default"
      gap="lg"
    >
      <Stack gap="xs">
        <Text as="p" variant="field-label">
          {t("settings.followInvite.title")}
        </Text>
        <Text as="p" variant="field-hint">
          {t("settings.followInvite.desc")}
        </Text>
      </Stack>

      <Inline gap="none" align="center">
        <Input
          value={inviteUrl}
          placeholder={
            isLoading ? "Loading..." : t("settings.followInvite.notIssued")
          }
          readOnly
          className="h-9 flex-1 rounded-r-none border-bpim-border bg-bpim-bg/40 font-mono text-xs focus-visible:ring-0"
        />
        {token && (
          <Button
            type="button"
            variant="secondary"
            aria-label={t("settings.followInvite.copy")}
            borderSide="y"
            borderColor="default"
            hoverBackground="overlay-base"
            paddingX="lg"
            onClick={copyToClipboard}
            size="lg"
          >
            <Copy className="h-4 w-4" />
          </Button>
        )}
        <Button
          type="button"
          size="sm"
          height="9"
          noShrink
          paddingX="xl"
          disabled={isLoading}
          onClick={handleGenerateClick}
          weight="bold"
          shape="joinedLeft"
        >
          {isLoading ? (
            <LoadingSpinner size="sm" />
          ) : token ? (
            <RefreshCw className="mr-1 h-3 w-3" />
          ) : (
            t("settings.followInvite.issue")
          )}
          {token && t("settings.followInvite.reissue")}
        </Button>
      </Inline>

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
    </Stack>
  );
}

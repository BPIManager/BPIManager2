"use client";

import { useState } from "react";
import { useApiKey } from "@/hooks/users/useAPIKey";
import ActionConfirmDialog from "@/components/partials/modal/Confirmation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Key, Copy, RefreshCw } from "lucide-react";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

export default function ApiKeyUi() {
  const { keyInfo, generate, isLoading } = useApiKey();
  const [rawKey, setRawKey] = useState<string | null>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const { t } = useTranslation();

  const executeGenerate = async () => {
    try {
      const key = await generate();
      setRawKey(key);
      toast.success(t("settings.apiKey.issued"), { duration: 10000 });
      setIsConfirmOpen(false);
    } catch {
      toast.error(t("settings.apiKey.failed"));
    }
  };

  const handleGenerateClick = () => {
    if (keyInfo?.exists) {
      setIsConfirmOpen(true);
    } else {
      executeGenerate();
    }
  };

  const copyToClipboard = () => {
    const text = rawKey || keyInfo?.key;
    if (text) {
      navigator.clipboard.writeText(text);
      toast.success(t("settings.apiKey.copied"));
    }
  };

  return (
    <Stack
      gap="3xl"
      radius="card"
      border="default"
      surface="background"
      padding="3xl"
      marginTop="xl"
      rowAt="md"
      rowAlign="center"
      rowJustify="between"
    >
      <Stack gap="xs">
        <Inline foreground="primary" gap="md" align="center">
          <Key className="h-4 w-4" />
          <Text variant="inherit" weight="bold">
            {t("settings.apiKey.title")}
          </Text>
        </Inline>
        <Text as="p" variant="muted">
          {t("settings.apiKey.desc")}
        </Text>
      </Stack>

      <Stack mdWidth="auto" gap="md" fullWidth>
        <Inline mdWidth="112.5" gap="none" align="center" fullWidth>
          <Input
            value={rawKey || keyInfo?.key || ""}
            placeholder={
              isLoading ? "Loading..." : t("settings.apiKey.notIssued")
            }
            readOnly
            className="h-9 flex-1 rounded-r-none border-bpim-border bg-bpim-bg/40 font-mono text-xs focus-visible:ring-0"
          />
          {(rawKey || keyInfo?.exists) && (
            <Button
              variant="secondary"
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
            paddingX="3xl"
            disabled={isLoading}
            onClick={handleGenerateClick}
            size="lg"
            weight="bold"
            shape="joinedLeft"
          >
            {isLoading ? (
              <LoadingSpinner size="sm" />
            ) : keyInfo?.exists ? (
              <RefreshCw className="mr-1 h-3 w-3" />
            ) : (
              t("settings.apiKey.issue")
            )}
            {keyInfo?.exists && t("settings.apiKey.reissue")}
          </Button>
        </Inline>
        {rawKey && (
          <Text
            variant="inherit"
            as="p"
            size="10px"
            weight="bold"
            color="warning"
          >
            {t("settings.apiKey.warning")}
          </Text>
        )}
      </Stack>

      <ActionConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={executeGenerate}
        isLoading={isLoading}
        title={t("settings.apiKey.dialogTitle")}
        description={t("settings.apiKey.dialogDesc")}
        confirmLabel={t("common.reissue")}
        isDestructive
      />
    </Stack>
  );
}

"use client";

import { useState } from "react";
import { useApiKey } from "@/hooks/users/useAPIKey";
import ActionConfirmDialog from "@/components/partials/modal/Confirmation";
import { Button } from "@/components/ui/button";
import CopyField from "@/components/ui/complex/form/copy-field";
import { toast } from "sonner";
import { Key, RefreshCw } from "lucide-react";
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
        <CopyField
          label={t("settings.apiKey.title")}
          value={rawKey || keyInfo?.key || ""}
          placeholder={t(isLoading ? "common.loading" : "settings.apiKey.notIssued")}
          copy={(rawKey || keyInfo?.exists) ? { label: t("common.copy"), onClick: copyToClipboard } : undefined}
          className="md:w-112.5"
        >
          <Button
            disabled={isLoading}
            onClick={handleGenerateClick}
            size="lg"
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
        </CopyField>
        {rawKey && (
          <Text
            variant="strong-small"
            as="p"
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

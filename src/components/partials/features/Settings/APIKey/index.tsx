"use client";

import { useState } from "react";
import { useApiKey } from "@/hooks/users/useAPIKey";
import ActionConfirmDialog from "@/components/ui/complex/overlay/action-confirm-dialog/action-confirm-dialog";
import { toast } from "sonner";
import { Key, RefreshCw } from "lucide-react";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useTranslation } from "@/hooks/common/useTranslation";
import SettingRow from "@/components/ui/complex/form/setting-row/setting-row";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import CopyField from "@/components/ui/complex/form/copy-field/copy-field";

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
    <SettingRow
      stacked
      icon={Key}
      title={t("settings.apiKey.title")}
      description={t("settings.apiKey.desc")}
    >
      <Flex w={{ base: "full", md: "auto" }} direction="col" gap={2}>
        <Flex w={{ base: "full", md: 112.5 }} align="center">
          <CopyField
            value={rawKey || keyInfo?.key || ""}
            placeholder={
              isLoading ? "Loading..." : t("settings.apiKey.notIssued")
            }
            onCopy={rawKey || keyInfo?.exists ? copyToClipboard : undefined}
            actionDisabled={isLoading}
            onAction={handleGenerateClick}
            action={
              isLoading ? (
                <LoadingSpinner size="sm" />
              ) : keyInfo?.exists ? (
                <>
                  <RefreshCw aria-hidden />
                  {t("settings.apiKey.reissue")}
                </>
              ) : (
                t("settings.apiKey.issue")
              )
            }
          />
        </Flex>
        {rawKey && (
          <Text as="p" textStyle="label" tone="warning">
            {t("settings.apiKey.warning")}
          </Text>
        )}
      </Flex>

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
    </SettingRow>
  );
}

"use client";

import { useState } from "react";
import { useApiKey } from "@/hooks/users/useAPIKey";
import ActionConfirmDialog from "@/components/ui/complex/action-confirm-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Key, Copy, RefreshCw } from "lucide-react";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useTranslation } from "@/hooks/common/useTranslation";
import SettingRow from "@/components/ui/complex/setting-row";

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
      icon={Key}
      title={t("settings.apiKey.title")}
      description={t("settings.apiKey.desc")}
    >

      <div className="flex w-full flex-col gap-2 md:w-auto">
        <div className="flex w-full items-center md:w-112.5">
          <Input
            value={rawKey || keyInfo?.key || ""}
            placeholder={isLoading ? "Loading..." : t("settings.apiKey.notIssued")}
            readOnly
            className="h-9 flex-1 rounded-r-none border-bpim-border bg-bpim-bg/40 font-mono text-xs focus-visible:ring-0"
          />
          {(rawKey || keyInfo?.exists) && (
            <Button
              variant="secondary"
              className="h-9 rounded-none border-y border-bpim-border px-3 hover:bg-bpim-overlay"
              onClick={copyToClipboard}
            >
              <Copy className="h-4 w-4" />
            </Button>
          )}
          <Button
            className="h-9 rounded-l-none px-6 font-bold"
            disabled={isLoading}
            onClick={handleGenerateClick}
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
        </div>
        {rawKey && (
          <p className="text-2xs font-bold text-bpim-warning">
            {t("settings.apiKey.warning")}
          </p>
        )}
      </div>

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

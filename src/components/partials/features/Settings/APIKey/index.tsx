"use client";

import { useState } from "react";
import { useApiKey } from "@/hooks/users/useAPIKey";
import ActionConfirmDialog from "@/components/ui/complex/overlay/action-confirm-dialog/action-confirm-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Key, Copy, RefreshCw } from "lucide-react";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useTranslation } from "@/hooks/common/useTranslation";
import SettingRow from "@/components/ui/complex/form/setting-row/setting-row";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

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
      <Flex w={{ base: "full", md: "auto" }} direction="col" gap={2}>
        <Flex w={{ base: "full", md: 112.5 }} align="center">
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
              value={rawKey || keyInfo?.key || ""}
              placeholder={
                isLoading ? "Loading..." : t("settings.apiKey.notIssued")
              }
              readOnly
            />
          </Box>
          {(rawKey || keyInfo?.exists) && (
            <Box
              asChild
              h={9}
              rounded="none"
              borderY
              borderColor="bpim-border"
              px={3}
              _hover={{ bg: "bpim-overlay" }}
            >
              <Button variant="secondary" onClick={copyToClipboard}>
                <Box as={Copy} h={4} w={4} />
              </Button>
            </Box>
          )}
          <Box asChild h={9} roundedL="none" px={6} fontWeight="bold">
            <Button disabled={isLoading} onClick={handleGenerateClick}>
              {isLoading ? (
                <LoadingSpinner size="sm" />
              ) : keyInfo?.exists ? (
                <Box as={RefreshCw} mr={1} h={3} w={3} />
              ) : (
                t("settings.apiKey.issue")
              )}
              {keyInfo?.exists && t("settings.apiKey.reissue")}
            </Button>
          </Box>
        </Flex>
        {rawKey && (
          <Text as="p" fontSize="2xs" fontWeight="bold" color="bpim-warning">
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

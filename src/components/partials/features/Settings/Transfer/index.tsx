"use client";

import { useState } from "react";
import { useUser } from "@/contexts/users/UserContext";
import { useFirestoreDataCheck } from "@/hooks/firestore/checkData";
import { versionTitles } from "@/constants/iidx/versionTitles";
import { API_V2_PREFIX } from "@/constants/logic/apiEndpoints";
import ActionConfirmDialog from "@/components/partials/modal/Confirmation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Database, RefreshCw } from "lucide-react";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

export default function TransferUi() {
  const { fbUser } = useUser();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const { checkData, foundVersions, isChecking } = useFirestoreDataCheck(
    fbUser?.uid,
  );
  const { t } = useTranslation();

  const handleOpenConfirm = async () => {
    setIsConfirmOpen(true);
    await checkData();
  };

  const handleSyncFirestore = async () => {
    if (!fbUser?.uid) return;
    setIsSyncing(true);
    try {
      const idToken = await fbUser.getIdToken(true);
      const response = await fetch(
        `${API_V2_PREFIX}/users/${fbUser.uid}/scores/transfer`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${idToken}`,
          },
        },
      );
      if (!response.ok) throw new Error("transfer failed");
      toast.success(t("settings.transfer.success"));
      setIsConfirmOpen(false);
    } catch {
      toast.error(t("settings.transfer.error"));
    } finally {
      setIsSyncing(false);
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
          <Database className="h-4 w-4" />
          <Text variant="inherit" weight="bold">
            {t("settings.transfer.title")}
          </Text>
        </Inline>
        <Text as="p" variant="muted">
          {t("settings.transfer.desc")}
        </Text>
        <Stack
          textSize="10px"
          foreground="warning"
          textLeading="relaxed"
          gap="micro"
          marginTop="xs"
        >
          <span>{t("settings.transfer.warning1")}</span>
          <span>{t("settings.transfer.warning2")}</span>
        </Stack>
      </Stack>

      <Button
        variant="outline"
        onClick={handleOpenConfirm}
        disabled={isSyncing}
        minWidth="25"
        gap="md"
        responsiveWidth="md"
      >
        {isSyncing ? <LoadingSpinner size="sm" /> : <RefreshCw />}
        {isSyncing
          ? t("settings.transfer.syncing")
          : t("settings.transfer.sync")}
      </Button>

      <ActionConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleSyncFirestore}
        title={t("settings.transfer.dialogTitle")}
        isDestructive
        isLoading={isSyncing}
        description={
          <Stack gap="xl" textAlign="left">
            <Text as="p" variant="body">
              {t("settings.transfer.dialogDesc")}
            </Text>

            <div className="rounded-md border border-bpim-border bg-bpim-surface-2/60 p-3">
              <Text
                variant="muted-strong-small"
                marginBottom="md"
                display="block"
              >
                {t("settings.transfer.migratableData")}
              </Text>
              {isChecking ? (
                <Inline textSize="xs" foreground="text" gap="md" align="center">
                  <LoadingSpinner size="xs" />
                  <span>{t("common.scanning")}</span>
                </Inline>
              ) : foundVersions.length > 0 ? (
                <Inline gap="md" wrap align="stretch">
                  {foundVersions.map((v) => (
                    <Badge
                      key={v}
                      variant="secondary"
                      className="bg-bpim-primary/10 text-bpim-primary hover:bg-bpim-primary/20"
                    >
                      {versionTitles.find((item) => item.num === String(v))
                        ?.title || `Ver.${v}`}
                    </Badge>
                  ))}
                </Inline>
              ) : (
                <Text
                  variant="inherit"
                  as="p"
                  size="xs"
                  weight="bold"
                  color="danger"
                >
                  {t("settings.transfer.noData")}
                </Text>
              )}
            </div>

            <Text
              variant="inherit"
              as="p"
              size="11px"
              weight="bold"
              color="warning"
              leading="tight"
            >
              {t("settings.transfer.overwriteWarning")}
            </Text>
            <Text
              variant="inherit"
              as="p"
              size="11px"
              color="danger"
              leading="tight"
            >
              {t("settings.transfer.timeWarning")}
            </Text>
          </Stack>
        }
        confirmLabel={
          foundVersions.length > 0
            ? t("settings.transfer.sync")
            : t("settings.transfer.cannotProceed")
        }
      />
    </Stack>
  );
}

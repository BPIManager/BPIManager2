"use client";

import { useState } from "react";
import { useUser } from "@/contexts/users/UserContext";
import { useFirestoreDataCheck } from "@/hooks/firestore/checkData";
import { versionTitles } from "@/constants/iidx/versionTitles";
import { API_V2_PREFIX } from "@/constants/logic/apiEndpoints";
import ActionConfirmDialog from "@/components/ui/complex/overlay/action-confirm-dialog/action-confirm-dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Database, RefreshCw } from "lucide-react";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useTranslation } from "@/hooks/common/useTranslation";
import SettingRow from "@/components/ui/complex/form/setting-row/setting-row";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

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
    <SettingRow
      icon={Database}
      title={t("settings.transfer.title")}
      description={
        <>
          {t("settings.transfer.desc")}
          <Flex as="span" direction="col" gap={0.5} pt={1} color="bpim-warning">
            <span>{t("settings.transfer.warning1")}</span>
            <span>{t("settings.transfer.warning2")}</span>
          </Flex>
        </>
      }
    >
      <Box asChild w={{ base: "full", md: "auto" }} minW={25} gap={2}>
        <Button
          variant="outline"
          onClick={handleOpenConfirm}
          disabled={isSyncing}
        >
          {isSyncing ? <LoadingSpinner size="sm" /> : <RefreshCw />}
          {isSyncing
            ? t("settings.transfer.syncing")
            : t("settings.transfer.sync")}
        </Button>
      </Box>

      <ActionConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleSyncFirestore}
        title={t("settings.transfer.dialogTitle")}
        isDestructive
        isLoading={isSyncing}
        description={
          <Flex direction="col" gap={4} textAlign="left">
            <Text as="p" fontSize="sm" color="bpim-text">
              {t("settings.transfer.dialogDesc")}
            </Text>

            <Box
              rounded="md"
              border
              borderColor="bpim-border"
              bg="bpim-surface-2/60"
              p={3}
            >
              <Text
                mb={2}
                display="block"
                fontSize="xs"
                fontWeight="bold"
                color="bpim-muted"
              >
                {t("settings.transfer.migratableData")}
              </Text>
              {isChecking ? (
                <Flex align="center" gap={2} fontSize="xs" color="bpim-text">
                  <LoadingSpinner size="xs" />
                  <span>{t("common.scanning")}</span>
                </Flex>
              ) : foundVersions.length > 0 ? (
                <Flex wrap="wrap" gap={2}>
                  {foundVersions.map((v) => (
                    <Box
                      asChild
                      key={v}
                      bg="bpim-primary/10"
                      color="bpim-primary"
                      _hover={{ bg: "bpim-primary/20" }}
                    >
                      <Badge variant="secondary">
                        {versionTitles.find((item) => item.num === String(v))
                          ?.title || `Ver.${v}`}
                      </Badge>
                    </Box>
                  ))}
                </Flex>
              ) : (
                <Text
                  as="p"
                  fontSize="xs"
                  color="bpim-danger"
                  fontWeight="bold"
                >
                  {t("settings.transfer.noData")}
                </Text>
              )}
            </Box>

            <Text
              as="p"
              fontSize="xs"
              color="bpim-warning"
              fontWeight="bold"
              leading="tight"
            >
              {t("settings.transfer.overwriteWarning")}
            </Text>
            <Text as="p" fontSize="xs" color="bpim-danger" leading="tight">
              {t("settings.transfer.timeWarning")}
            </Text>
          </Flex>
        }
        confirmLabel={
          foundVersions.length > 0
            ? t("settings.transfer.sync")
            : t("settings.transfer.cannotProceed")
        }
      />
    </SettingRow>
  );
}

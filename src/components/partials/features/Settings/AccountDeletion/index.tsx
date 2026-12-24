import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BadgeX } from "lucide-react";
import ActionConfirmDialog from "@/components/ui/complex/overlay/action-confirm-dialog/action-confirm-dialog";
import { useAccountDeletion } from "@/hooks/users/useAccountDeletion";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import SettingRow from "@/components/ui/complex/form/setting-row/setting-row";

export default function AccountDeletionUi() {
  const {
    isOpen,
    handleOpen,
    handleClose,
    confirmUserName,
    setConfirmUserName,
    isConfirmed,
    isDeleting,
    handleDelete,
    userName,
  } = useAccountDeletion();
  const { t } = useTranslation();

  return (
    <>
      <SettingRow
        danger
        icon={BadgeX}
        title={t("settings.deletion.title")}
        description={
          <>
            {t("settings.deletion.desc")}
            <br />
            {t("settings.deletion.irreversible")}
          </>
        }
      >
        <Box asChild shrink={0}>
          <Button variant="destructive" size="sm" onClick={handleOpen}>
            {t("common.confirm")}
          </Button>
        </Box>
      </SettingRow>

      <ActionConfirmDialog
        isOpen={isOpen}
        onClose={handleClose}
        onConfirm={handleDelete}
        isDestructive
        isLoading={isDeleting}
        isConfirmDisabled={!isConfirmed}
        title={t("settings.deletion.dialogTitle")}
        confirmLabel={t("common.delete")}
        description={
          <Flex direction="col" gap={4}>
            <Flex direction="col" gap={2} textStyle="lead" tone="muted">
              <span>{t("settings.deletion.warning")}</span>
              <span>
                {t("settings.deletion.confirmPrompt")}
                <Text as="strong" numeric tone="default">
                  {userName}
                </Text>
                {t("settings.deletion.confirmPromptSuffix")}
              </span>
            </Flex>
            <Input
              value={confirmUserName}
              onChange={(e) => setConfirmUserName(e.target.value)}
              placeholder={userName}
              disabled={isDeleting}
              autoComplete="off"
            />
          </Flex>
        }
      />
    </>
  );
}

import { Button } from "@/components/ui/button";
import TextField from "@/components/ui/complex/form/text-field";
import { BadgeX, Trash2 } from "lucide-react";
import ActionConfirmDialog from "@/components/partials/modal/Confirmation";
import { useAccountDeletion } from "@/hooks/users/useAccountDeletion";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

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
      <Stack
        borderColor="red-soft"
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
          <Inline foreground="danger" gap="md" align="center">
            <BadgeX className="h-4 w-4" />
            <Text variant="inherit" weight="bold">
              {t("settings.deletion.title")}
            </Text>
          </Inline>
          <Text as="p" variant="muted">
            {t("settings.deletion.desc")}
          </Text>
          <Text italic as="p" variant="caption">
            {t("settings.deletion.irreversible")}
          </Text>
        </Stack>
        <Button
          variant="destructive"
          onClick={handleOpen}
          gap="md"
          responsiveWidth="md"
        >
          <Trash2 className="h-4 w-4" />
          {t("common.confirm")}
        </Button>
      </Stack>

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
          <Stack gap="xl">
            <Stack asChild gap="md">
              <Text as="div" variant="muted">
                <span>{t("settings.deletion.warning")}</span>
                <span>
                  {t("settings.deletion.confirmPrompt")}
                  <Text
                    variant="inherit"
                    as="strong"
                    color="text"
                    family="mono"
                  >
                    {userName}
                  </Text>
                  {t("settings.deletion.confirmPromptSuffix")}
                </span>
              </Text>
            </Stack>
            <TextField
              label={t("settings.deletion.confirmPrompt")}
              name="confirmUserName"
              value={confirmUserName}
              onChange={setConfirmUserName}
              placeholder={userName}
              disabled={isDeleting}
              autoComplete="off"
            />
          </Stack>
        }
      />
    </>
  );
}

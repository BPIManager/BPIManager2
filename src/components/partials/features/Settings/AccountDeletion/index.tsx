import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BadgeX, Trash2 } from "lucide-react";
import ActionConfirmDialog from "@/components/ui/complex/overlay/action-confirm-dialog/action-confirm-dialog";
import { useAccountDeletion } from "@/hooks/users/useAccountDeletion";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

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
      <Surface
        display="flex"
        variant="danger"
        padding="xl"
        mt={4}
        direction={{ base: "col", md: "row" }}
        gap={6}
        align={{ md: "center" }}
        justify={{ md: "between" }}
      >
        <Flex direction="col" gap={1}>
          <Flex align="center" gap={2} tone="danger">
            <Box as={BadgeX} h={4} w={4} />
            <Text textStyle="strong">{t("settings.deletion.title")}</Text>
          </Flex>
          <Text as="p" textStyle="lead" tone="muted">
            {t("settings.deletion.desc")}
          </Text>
          <Text as="p" textStyle="caption" tone="muted" italic>
            {t("settings.deletion.irreversible")}
          </Text>
        </Flex>
        <Box asChild w={{ base: "full", md: "auto" }} gap={2}>
          <Button variant="destructive" onClick={handleOpen}>
            <Box as={Trash2} h={4} w={4} />
            {t("common.confirm")}
          </Button>
        </Box>
      </Surface>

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

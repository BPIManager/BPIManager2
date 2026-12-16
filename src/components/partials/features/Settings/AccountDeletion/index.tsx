import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BadgeX, Trash2 } from "lucide-react";
import ActionConfirmDialog from "@/components/ui/complex/overlay/action-confirm-dialog/action-confirm-dialog";
import { useAccountDeletion } from "@/hooks/users/useAccountDeletion";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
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
      <Flex
        mt={4}
        direction={{ base: "col", md: "row" }}
        gap={6}
        rounded="xl"
        border
        borderColor="red-900/30"
        bg="bpim-bg"
        p={6}
        align={{ md: "center" }}
        justify={{ md: "between" }}
      >
        <Flex direction="col" gap={1}>
          <Flex align="center" gap={2} color="bpim-danger">
            <Box as={BadgeX} h={4} w={4} />
            <Text fontWeight="bold">{t("settings.deletion.title")}</Text>
          </Flex>
          <Text as="p" fontSize="sm" color="bpim-muted">
            {t("settings.deletion.desc")}
          </Text>
          <Text as="p" fontSize="2xs" color="bpim-muted" italic>
            {t("settings.deletion.irreversible")}
          </Text>
        </Flex>
        <Box asChild w={{ base: "full", md: "auto" }} gap={2}>
          <Button variant="destructive" onClick={handleOpen}>
            <Box as={Trash2} h={4} w={4} />
            {t("common.confirm")}
          </Button>
        </Box>
      </Flex>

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
            <Flex direction="col" gap={2} fontSize="sm" color="bpim-muted">
              <span>{t("settings.deletion.warning")}</span>
              <span>
                {t("settings.deletion.confirmPrompt")}
                <Text as="strong" color="bpim-text" fontFamily="mono">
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

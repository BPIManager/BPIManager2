import { Trash2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import ActionConfirmDialog from "@/components/ui/complex/overlay/action-confirm-dialog/action-confirm-dialog";
import { useBatchDelete } from "@/hooks/batches/useBatchDelete";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

interface Props {
  userId: string;
  batchId: string;
  version: string;
  isLatest: boolean;
}

const BatchDeleteSection = ({ userId, batchId, version, isLatest }: Props) => {
  const { t } = useTranslation();
  const { isOpen, setIsOpen, isDeleting, handleDelete } = useBatchDelete(
    userId,
    batchId,
    version,
  );

  return (
    <>
      <Flex mt={8} justify="end" borderT borderColor="bpim-border" pt={6}>
        <Box
          asChild
          rounded="full"
          borderColor="bpim-danger/50"
          bg="transparent"
          px={4}
          fontSize="xs"
          fontWeight="bold"
          color="bpim-danger"
          _hover={{ bg: "bpim-danger/10" }}
        >
          <Button variant="outline" size="sm" onClick={() => setIsOpen(true)}>
            <Box as={Trash2Icon} mr={2} h={4} w={4} />
            {t("logs.detail.delete.button")}
          </Button>
        </Box>
      </Flex>

      <ActionConfirmDialog
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        onConfirm={handleDelete}
        title={
          isLatest
            ? t("logs.detail.delete.title")
            : t("logs.detail.delete.notLatestTitle")
        }
        description={
          isLatest
            ? t("logs.detail.delete.desc")
            : t("logs.detail.delete.notLatestDesc")
        }
        confirmLabel={t("logs.detail.delete.confirm")}
        isDestructive={isLatest}
        isConfirmDisabled={!isLatest}
        isLoading={isDeleting}
      />
    </>
  );
};

export default BatchDeleteSection;

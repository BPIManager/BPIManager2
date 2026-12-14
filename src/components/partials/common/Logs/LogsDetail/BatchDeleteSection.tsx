import { Trash2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import ActionConfirmDialog from "@/components/partials/modal/Confirmation";
import { useBatchDelete } from "@/hooks/batches/useBatchDelete";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Inline } from "@/components/ui/complex/layout/layout";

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
      <Inline
        borderSide="top"
        paddingTop="3xl"
        gap="none"
        align="stretch"
        justify="end"
        border="default"
        marginTop="4xl"
      >
        <Button
          variant="outline"
          size="sm"
          borderColor="danger-muted"
          background="transparent"
          foreground="danger"
          hoverBackground="danger-soft"
          paddingX="xl"
          onClick={() => setIsOpen(true)}
          weight="bold"
        >
          <Trash2Icon className="mr-2 h-4 w-4" />
          {t("logs.detail.delete.button")}
        </Button>
      </Inline>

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

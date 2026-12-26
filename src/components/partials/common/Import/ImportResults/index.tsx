import ImportSuccessModal from "@/components/partials/common/Import/SuccessModal";
import TowerImportSuccessModal from "@/components/partials/common/Import/TowerSuccessModal/ui";
import ActionConfirmDialog from "@/components/ui/complex/overlay/action-confirm-dialog/action-confirm-dialog";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import TextLink from "@/components/ui/complex/navigation/text-link/text-link";
import { latestVersionReleaseDate } from "@/constants/iidx/iidxVersions";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { ImportForm } from "@/hooks/import/useImportForm";

/** 誤って旧バージョンCSVを取り込んでしまった場合の削除方法を案内するツイート */
const LEGACY_IMPORT_DELETE_GUIDE_URL =
  "https://x.com/BPIManager/status/2046212431773602001";

/** 取り込みの結果と、旧バージョンの CSV らしいときの確認 */
const ImportResults = ({
  score,
  version,
  onCloseScore,
  tower,
  onCloseTower,
  legacyConfirm,
}: ImportForm["results"]) => {
  const { t, tFormat } = useTranslation();

  return (
    <>
      <ImportSuccessModal
        result={score}
        version={version}
        onClose={onCloseScore}
      />

      <TowerImportSuccessModal result={tower} onClose={onCloseTower} />

      <ActionConfirmDialog
        {...legacyConfirm}
        title={t("import.legacyConfirm.title")}
        confirmLabel={t("import.legacyConfirm.confirm")}
        cancelLabel={t("import.legacyConfirm.cancel")}
        description={
          <Flex direction="col" gap={2}>
            <p>
              {tFormat("import.legacyConfirm.description", {
                date: latestVersionReleaseDate,
              })}
            </p>
            <Text as="p" tone="muted">
              {t("import.legacyConfirm.deleteHintPrefix")}
              <TextLink
                href={LEGACY_IMPORT_DELETE_GUIDE_URL}
                target="_blank"
                rel="noopener noreferrer"
                tone="primary"
              >
                {t("import.legacyConfirm.deleteHintLinkText")}
              </TextLink>
              {t("import.legacyConfirm.deleteHintSuffix")}
            </Text>
          </Flex>
        }
      />
    </>
  );
};

export default ImportResults;

import { mutate } from "swr";
import ImportResults from "@/components/partials/common/Import/ImportResults";
import ImportTabs from "@/components/partials/common/Import/ImportTabs";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import { useTranslation } from "@/hooks/common/useTranslation";
import { useImportForm } from "@/hooks/import/useImportForm";

interface ImportSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** ダッシュボードを開いたまま取り込む面。成功したら閉じて結果を出し、後ろの値をすべて取り直す */
const ImportSheet = ({ open, onOpenChange }: ImportSheetProps) => {
  const { t } = useTranslation();
  const { score, tower, results } = useImportForm(() => {
    onOpenChange(false);
    void mutate(() => true);
  });

  return (
    <>
      <ResponsiveSheet
        open={open}
        // 確認のダイアログを押したことも「面の外を押した」と届くので、確認中は無視する
        onOpenChange={(next) => {
          if (!results.legacyConfirm.isOpen) onOpenChange(next);
        }}
        title={t("import.view.title")}
        size="2xl"
        height="tall"
        sunken
        grabber
      >
        <ImportTabs score={score} tower={tower} />
      </ResponsiveSheet>
      <ImportResults {...results} />
    </>
  );
};

export default ImportSheet;

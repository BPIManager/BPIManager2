import { useState } from "react";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import TowerImportView from "@/components/partials/common/Import/TowerView";
import { useUser } from "@/contexts/users/UserContext";
import { useIidxTowerImport } from "@/hooks/import/useIidxTowerImport";
import { useTranslation } from "@/hooks/common/useTranslation";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  /** 取り込み先の初期バージョン */
  version: string;
  /** 取り込み成功後(モーダルを閉じる前)に呼ばれる */
  onImported: () => void;
}

const TowerImportModal = ({ isOpen, onClose, version, onImported }: Props) => {
  const { t } = useTranslation();
  const { fbUser } = useUser();
  const [csvData, setCsvData] = useState("");
  const [selectedVersion, setSelectedVersion] = useState<string[]>([version]);
  const { runImport, isProcessing, processStatus } = useIidxTowerImport(fbUser);

  const onStartImport = async () => {
    const success = await runImport(csvData, selectedVersion[0]);
    if (!success) return;
    setCsvData("");
    onImported();
    onClose();
  };

  return (
    <ResponsiveSheet
      open={isOpen}
      onOpenChange={(open) => !open && onClose()}
      title={t("import.tab.tower")}
      description={t("logs.perf.tower.modalDesc")}
      size="xl"
    >
      <TowerImportView
        stacked
        csvData={csvData}
        setCsvData={setCsvData}
        selectedVersion={selectedVersion}
        setSelectedVersion={setSelectedVersion}
        isProcessing={isProcessing}
        processStatus={processStatus}
        onStartImport={onStartImport}
      />
    </ResponsiveSheet>
  );
};

export default TowerImportModal;

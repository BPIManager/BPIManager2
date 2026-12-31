import { useCallback, useState } from "react";
import { dummyCsv } from "@/constants/ui/dummyCsv";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import { useUser } from "@/contexts/users/UserContext";
import { useBatchImport } from "@/hooks/import/useBatchImport";
import { useIidxTowerImport } from "@/hooks/import/useIidxTowerImport";
import { detectCsvType, type CsvType } from "@/utils/csv/detect";

/**
 * スコアと IIDX TOWER の取り込みフォームの状態。/import のページとダッシュボードの面で同じものを使う。
 *
 * @param onImported - 取り込みが成功したときに呼ぶ
 */
export function useImportForm(onImported?: () => void) {
  const { fbUser, refresh } = useUser();
  const [csvData, setRawCsvData] = useState(dummyCsv);
  const [detectedType, setDetectedType] = useState<CsvType>("unknown");
  const [version, setVersion] = useState<string[]>([latestVersion]);
  const [towerCsvData, setTowerCsvData] = useState("");
  const [towerVersion, setTowerVersion] = useState<string[]>([latestVersion]);
  const batch = useBatchImport(fbUser, refresh);
  const towerImport = useIidxTowerImport(fbUser);

  const setCsvData = useCallback((v: string) => {
    setRawCsvData(v);
    setDetectedType(v.trim() ? detectCsvType(v) : "unknown");
  }, []);

  const finishScore = (success: boolean | undefined) => {
    if (!success) return;
    setCsvData("");
    onImported?.();
  };

  return {
    /** 入力欄を通さず、最新バージョンの CSV を取り込む */
    importCsv: async (csv: string) =>
      finishScore(
        await batch.runImport(csv, latestVersion, { keepClipboard: true }),
      ),
    score: {
      csvData,
      setCsvData,
      detectedType,
      selectedVersion: version,
      setSelectedVersion: setVersion,
      isProcessing: batch.isProcessing,
      processStatus: batch.processStatus,
      onStartImport: async () =>
        finishScore(await batch.runImport(csvData, version[0])),
    },
    tower: {
      csvData: towerCsvData,
      setCsvData: setTowerCsvData,
      selectedVersion: towerVersion,
      setSelectedVersion: setTowerVersion,
      isProcessing: towerImport.isProcessing,
      processStatus: towerImport.processStatus,
      onStartImport: async () => {
        if (!(await towerImport.runImport(towerCsvData, towerVersion[0])))
          return;
        setTowerCsvData("");
        onImported?.();
      },
    },
    results: {
      score: batch.importResult,
      version: version[0],
      onCloseScore: () => batch.setImportResult(null),
      tower: towerImport.importResult,
      onCloseTower: () => towerImport.setImportResult(null),
      legacyConfirm: {
        isOpen: !!batch.pendingLegacyConfirm,
        isLoading: batch.isProcessing,
        onClose: batch.cancelLegacyImport,
        onConfirm: async () => finishScore(await batch.confirmLegacyImport()),
      },
    },
  };
}

export type ImportForm = ReturnType<typeof useImportForm>;

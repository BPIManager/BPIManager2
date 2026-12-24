import { towerDownloadUrl } from "@/constants/iidx/eamusementUrls";
import BookmarkletAccordion from "@/components/partials/common/Bookmarklet";
import { GuideGroup } from "@/components/ui/complex/navigation/guide-accordion/guide-accordion";
import Grid from "@/components/ui/complex/layout/box/grid";
import { useTranslation } from "@/hooks/common/useTranslation";
import { countCsvRows } from "@/utils/csv/countRows";
import ImportForm from "../ImportForm";

export interface TowerImportProps {
  csvData: string;
  setCsvData: (v: string) => void;
  selectedVersion: string[];
  setSelectedVersion: (v: string[]) => void;
  isProcessing: boolean;
  processStatus: string;
  onStartImport: () => void;
  /** モーダルなど幅の狭い場所で、広い画面でも縦に並べる */
  stacked?: boolean;
}

function isValidTowerCsv(csv: string): boolean {
  const lines = csv.trim().split(/\r?\n/);
  const dataLines = lines[0]?.startsWith("プレー日") ? lines.slice(1) : lines;
  return dataLines.some((line) => {
    const parts = line.split(",");
    if (parts.length < 3) return false;
    const dateStr = parts[0].trim().replace(/\//g, "-");
    return /^\d{4}-\d{2}-\d{2}$/.test(dateStr);
  });
}

const TowerImportView = ({
  csvData,
  setCsvData,
  selectedVersion,
  setSelectedVersion,
  stacked,
  ...run
}: TowerImportProps) => {
  const { t } = useTranslation();

  return (
    <Grid cols={{ base: 1, lg: stacked ? 1 : 2 }} gap={6} align="start">
      <ImportForm
        title={t("import.towerCsv.label")}
        sourceUrl={towerDownloadUrl}
        placeholder={
          "プレー日,鍵盤,スクラッチ\n2026/04/20,14419,1296\n2026/04/18,85630,7091"
        }
        csvData={csvData}
        setCsvData={setCsvData}
        detected={
          isValidTowerCsv(csvData)
            ? {
                label: t("import.towerCsv.detected"),
                count: countCsvRows(
                  csvData,
                  csvData.trim().startsWith("プレー日"),
                ),
                unit: t("import.towerCsv.dayUnit"),
              }
            : null
        }
        version={selectedVersion[0]}
        setVersion={(v) => setSelectedVersion([v])}
        blockUnknown
        {...run}
      />
      <GuideGroup title={t("import.registrationMethods.title")}>
        <BookmarkletAccordion />
      </GuideGroup>
    </Grid>
  );
};

export default TowerImportView;

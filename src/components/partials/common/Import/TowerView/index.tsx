import { towerDownloadUrl } from "@/constants/iidx/eamusementUrls";
import BookmarkletAccordion from "@/components/partials/common/Bookmarklet";
import { GuideGroup } from "@/components/ui/complex/navigation/guide-accordion/guide-accordion";
import Grid from "@/components/ui/complex/layout/box/grid";
import { useTranslation } from "@/hooks/common/useTranslation";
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

/** プレー日・鍵盤・スクラッチの 3 列が揃った日数 */
function countTowerDays(csv: string): number {
  return csv.split(/\r?\n/).filter((line) => {
    const parts = line.split(",");
    return (
      parts.length >= 3 &&
      /^\d{4}-\d{2}-\d{2}$/.test(parts[0].trim().replace(/\//g, "-"))
    );
  }).length;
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
  const days = countTowerDays(csvData);

  return (
    <Grid cols={{ base: 1, lg: stacked ? 1 : 2 }} gap={6} align="start">
      <ImportForm
        inputId="tower-csv"
        title={t("import.towerCsv.label")}
        sourceUrl={towerDownloadUrl}
        placeholder={
          "プレー日,鍵盤,スクラッチ\n2026/04/20,14419,1296\n2026/04/18,85630,7091"
        }
        csvData={csvData}
        setCsvData={setCsvData}
        detected={
          days > 0
            ? {
                label: t("import.towerCsv.detected"),
                count: days,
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

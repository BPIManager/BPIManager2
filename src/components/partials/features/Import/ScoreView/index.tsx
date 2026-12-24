import { iidxUrl } from "@/constants/iidx/eamusementUrls";
import BookmarkletAccordion from "@/components/partials/common/Bookmarklet";
import ImportForm from "@/components/partials/common/Import/ImportForm";
import { GuideGroup } from "@/components/ui/complex/navigation/guide-accordion/guide-accordion";
import AndroidAppAccordion from "../AndroidApp";
import CameraAppAccordion from "../CameraApp";
import ManualEntryAccordion from "../ManualEntry";
import McpEntryAccordion from "../McpEntry";
import DeleteGuideAccordion from "../DeleteGuide";
import InfinitasGuideAccordion from "../InfinitasGuide";
import {
  type CsvType,
  CSV_TYPE_LABELS,
  validateCsvTypeForVersion,
} from "@/utils/csv/detect";
import { countCsvRows } from "@/utils/csv/countRows";
import { useTranslation } from "@/hooks/common/useTranslation";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";

export interface ScoreImportProps {
  csvData: string;
  setCsvData: (v: string) => void;
  detectedType: CsvType;
  selectedVersion: string[];
  setSelectedVersion: (v: string[]) => void;
  isProcessing: boolean;
  processStatus: string;
  onStartImport: () => void;
}

const ScoreImportView = ({
  csvData,
  setCsvData,
  detectedType,
  selectedVersion,
  setSelectedVersion,
  ...run
}: ScoreImportProps) => {
  const { t } = useTranslation();
  const readable = !!csvData.trim() && detectedType !== "unknown";

  return (
    <Grid cols={{ base: 1, lg: 2 }} gap={6} align="start">
      <ImportForm
        title={t("import.csv.label")}
        sourceUrl={iidxUrl}
        placeholder={t("import.csv.placeholder")}
        csvData={csvData}
        setCsvData={setCsvData}
        detected={
          readable
            ? {
                label: CSV_TYPE_LABELS[detectedType],
                count: countCsvRows(csvData),
                unit: t("import.csv.rowUnit"),
              }
            : null
        }
        version={selectedVersion[0]}
        setVersion={(v) => setSelectedVersion([v])}
        versionError={
          readable
            ? validateCsvTypeForVersion(detectedType, selectedVersion[0])
            : null
        }
        {...run}
      />

      <Flex direction="col" gap={6}>
        <GuideGroup title={t("import.registrationMethods.title")}>
          <BookmarkletAccordion />
          <CameraAppAccordion />
          <AndroidAppAccordion />
          <McpEntryAccordion />
          <ManualEntryAccordion />
        </GuideGroup>
        <GuideGroup title={t("import.help.title")}>
          <InfinitasGuideAccordion />
          <DeleteGuideAccordion />
        </GuideGroup>
      </Flex>
    </Grid>
  );
};

export default ScoreImportView;

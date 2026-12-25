import { useMemo } from "react";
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
import { countCsvSongs } from "@/utils/csv/countSongs";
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
  const { t, tFormat } = useTranslation();
  const count = useMemo(() => countCsvSongs(csvData), [csvData]);

  return (
    <Grid cols={{ base: 1, lg: 2 }} gap={6} align="start">
      <ImportForm
        // BPIM2-Flutter が、この id の入力欄に CSV を入れて「インポートを開始」を押す
        inputId="csv-data"
        title={t("import.csv.label")}
        sourceUrl={iidxUrl}
        placeholder={t("import.csv.placeholder")}
        csvData={csvData}
        setCsvData={setCsvData}
        detected={
          count
            ? {
                label: CSV_TYPE_LABELS[detectedType],
                count: count.songs,
                unit: t("import.csv.songUnit"),
                note: tFormat("import.csv.charts", { n: count.charts }),
              }
            : null
        }
        version={selectedVersion[0]}
        setVersion={(v) => setSelectedVersion([v])}
        versionError={
          count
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

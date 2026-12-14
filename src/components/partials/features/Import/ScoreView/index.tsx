import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import Text from "@/components/ui/complex/typography/text";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Trash2, Upload, AlertCircle, CheckCircle2 } from "lucide-react";
import { versionsOptions } from "@/constants/iidx/versionTitles";
import { iidxUrl } from "@/constants/iidx/eamusementUrls";
import BookmarkletAccordion from "@/components/partials/common/Bookmarklet";
import AndroidAppAccordion from "../AndroidApp";
import CameraAppAccordion from "../CameraApp";
import ManualEntryAccordion from "../ManualEntry";
import McpEntryAccordion from "../McpEntry";
import DeleteGuideAccordion from "../DeleteGuide";
import InstructionSection from "../Instruction";
import StepCard from "@/components/partials/common/Import/StepCard";
import {
  type CsvType,
  CSV_TYPE_LABELS,
  validateCsvTypeForVersion,
} from "@/utils/csv/detect";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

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

const ScoreImportView = (props: ScoreImportProps) => {
  const { t } = useTranslation();
  const version = props.selectedVersion[0];
  const csvVersionError =
    props.csvData && props.detectedType !== "unknown"
      ? validateCsvTypeForVersion(props.detectedType, version)
      : null;

  return (
    <Stack gap="3xl">
      <StepCard
        step={1}
        title={
          <Text
            as="label"
            htmlFor="csv-data"
            size="sm"
            weight="bold"
            color="text"
          >
            {t("import.csv.label")}(
            <Text
              href={iidxUrl}
              target="_blank"
              rel="noopener noreferrer"
              underline
              decorationColor="primary-soft"
              underlineOffset="4"
              transition="colors"
              hoverDecorationColor="primary"
              variant="inherit"
              as="a"
              color="primary"
            >
              {t("import.csv.officialDownload")}
            </Text>
            )
          </Text>
        }
      >
        <Text as="p" variant="caption">
          {t("import.csv.pasteHint")}
          <br />
          {t("import.csv.clipboardHint")}
        </Text>
        <Textarea
          id="csv-data"
          placeholder={t("import.csv.placeholder")}
          className="max-h-12.5 border-bpim-border bg-bpim-surface-2 p-4 font-mono text-sm transition-colors focus:border-bpim-primary focus:ring-0"
          value={props.csvData}
          onChange={(e) => props.setCsvData(e.target.value)}
        />
        {props.csvData && (
          <Inline gap="sm" align="center">
            {props.detectedType !== "unknown" ? (
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-bpim-success" />
            ) : (
              <AlertCircle className="h-3.5 w-3.5 shrink-0 text-bpim-danger" />
            )}
            <Text
              variant="inherit"
              as="span"
              className={`text-xs font-bold ${
                props.detectedType !== "unknown"
                  ? "text-bpim-success"
                  : "text-bpim-danger"
              }`}
            >
              {props.detectedType !== "unknown"
                ? `${t("import.csv.detectedPrefix")}${CSV_TYPE_LABELS[props.detectedType]}`
                : t("import.csv.unsupported")}
            </Text>
          </Inline>
        )}
      </StepCard>

      <StepCard step={2} title={t("import.version.label")}>
        <Text as="p" variant="caption">
          {t("import.version.desc")}
        </Text>
        <Select
          value={props.selectedVersion[0]}
          onValueChange={(value) => props.setSelectedVersion([value])}
        >
          <SelectTrigger className="w-full border-bpim-border bg-bpim-surface-2 text-sm md:w-75">
            <SelectValue placeholder={t("import.version.placeholder")} />
          </SelectTrigger>
          <SelectContent className="border-bpim-border bg-bpim-bg text-bpim-text">
            {versionsOptions.map((v) => (
              <SelectItem key={v.value} value={v.value} disabled={v.disabled}>
                {v.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {csvVersionError && (
          <Inline
            borderColor="danger-strong-soft"
            background="danger-soft"
            gap="md"
            align="start"
            radius="lg"
            border="default"
            paddingX="xl"
            paddingY="lg"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-bpim-danger" />
            <Text
              variant="inherit"
              as="p"
              size="xs"
              color="danger"
              leading="relaxed"
            >
              {csvVersionError}
            </Text>
          </Inline>
        )}
      </StepCard>

      <StepCard step={3} title={t("import.step.run.title")}>
        <Stack gap="xl" align="center" justify="between" rowAt="sm">
          <Button
            variant="destructive"
            size="md"
            onClick={() => props.setCsvData("")}
            disabled={!props.csvData || props.isProcessing}
            responsiveWidth="sm"
          >
            <Trash2 className="mr-2 h-4 w-4" /> {t("import.button.clear")}
          </Button>
          <Button
            variant="primary"
            size="lg"
            paddingX="4xl"
            disabled={props.isProcessing || !!csvVersionError}
            onClick={props.onStartImport}
            weight="bold"
            responsiveWidth="sm"
          >
            {props.isProcessing ? (
              <>
                <Text
                  variant="inherit"
                  as="span"
                  width="4"
                  className="mr-2 h-4 animate-spin rounded-full border-2 border-bpim-border border-t-white"
                />
                {props.processStatus}
              </>
            ) : (
              <>
                <Upload className="mr-2 h-4 w-4" /> {t("import.button.start")}
              </>
            )}
          </Button>
        </Stack>
      </StepCard>

      <StepCard title={t("import.registrationMethods.title")}>
        <BookmarkletAccordion />
        <CameraAppAccordion />
        <AndroidAppAccordion />
        <ManualEntryAccordion />
        <McpEntryAccordion />
        <DeleteGuideAccordion />
      </StepCard>

      <InstructionSection />
    </Stack>
  );
};

export default ScoreImportView;

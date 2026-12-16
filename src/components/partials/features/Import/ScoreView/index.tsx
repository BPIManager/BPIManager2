import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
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
import Notice from "@/components/ui/complex/feedback/notice/notice";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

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
    <Flex direction="col" gap={6}>
      <StepCard
        step={1}
        title={
          <Box asChild fontSize="sm" fontWeight="bold" color="bpim-text">
            <Label htmlFor="csv-data">
              {t("import.csv.label")}(
              <Box
                as="a"
                href={iidxUrl}
                target="_blank"
                rel="noopener noreferrer"
                color="bpim-primary"
                underline
                decorationColor="bpim-primary/30"
                underlineOffset={4}
                transition="colors"
                _hover={{ decorationColor: "bpim-primary" }}
              >
                {t("import.csv.officialDownload")}
              </Box>
              )
            </Label>
          </Box>
        }
      >
        <Text as="p" fontSize="2xs" color="bpim-muted">
          {t("import.csv.pasteHint")}
          <br />
          {t("import.csv.clipboardHint")}
        </Text>
        <Box
          asChild
          maxH={12.5}
          borderColor="bpim-border"
          bg="bpim-surface-2"
          p={4}
          fontFamily="mono"
          fontSize="sm"
          transition="colors"
          _focus={{ borderColor: "bpim-primary", ring: 0 }}
        >
          <Textarea
            id="csv-data"
            placeholder={t("import.csv.placeholder")}
            value={props.csvData}
            onChange={(e) => props.setCsvData(e.target.value)}
          />
        </Box>
        {props.csvData && (
          <Flex align="center" gap={1.5}>
            {props.detectedType !== "unknown" ? (
              <Box
                as={CheckCircle2}
                h={3.5}
                w={3.5}
                shrink={0}
                color="bpim-success"
              />
            ) : (
              <Box
                as={AlertCircle}
                h={3.5}
                w={3.5}
                shrink={0}
                color="bpim-danger"
              />
            )}
            <Text
              fontSize="xs"
              fontWeight="bold"
              color={
                props.detectedType !== "unknown"
                  ? "bpim-success"
                  : "bpim-danger"
              }
            >
              {props.detectedType !== "unknown"
                ? `${t("import.csv.detectedPrefix")}${CSV_TYPE_LABELS[props.detectedType]}`
                : t("import.csv.unsupported")}
            </Text>
          </Flex>
        )}
      </StepCard>

      <StepCard step={2} title={t("import.version.label")}>
        <Text as="p" fontSize="2xs" color="bpim-muted">
          {t("import.version.desc")}
        </Text>
        <Select
          value={props.selectedVersion[0]}
          onValueChange={(value) => props.setSelectedVersion([value])}
        >
          <Box
            asChild
            w={{ base: "full", md: 75 }}
            borderColor="bpim-border"
            bg="bpim-surface-2"
            fontSize="sm"
          >
            <SelectTrigger>
              <SelectValue placeholder={t("import.version.placeholder")} />
            </SelectTrigger>
          </Box>
          <Box asChild borderColor="bpim-border" bg="bpim-bg" color="bpim-text">
            <SelectContent>
              {versionsOptions.map((v) => (
                <SelectItem key={v.value} value={v.value} disabled={v.disabled}>
                  {v.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Box>
        </Select>
        {csvVersionError && <Notice tone="danger">{csvVersionError}</Notice>}
      </StepCard>

      <StepCard step={3} title={t("import.step.run.title")}>
        <Flex
          direction={{ base: "col", sm: "row" }}
          align="center"
          justify="between"
          gap={4}
        >
          <Box
            asChild
            w={{ base: "full", sm: "auto" }}
            color="bpim-danger"
            _hover={{ bg: "bpim-danger/10", color: "bpim-danger" }}
          >
            <Button
              variant="ghost"
              onClick={() => props.setCsvData("")}
              disabled={!props.csvData || props.isProcessing}
            >
              <Box as={Trash2} mr={2} h={4} w={4} /> {t("import.button.clear")}
            </Button>
          </Box>
          <Box
            asChild
            w={{ base: "full", sm: "auto" }}
            bg="bpim-primary"
            px={8}
            fontWeight="bold"
            color="white"
            _hover={{ bg: "bpim-primary" }}
          >
            <Button
              size="lg"
              disabled={props.isProcessing || !!csvVersionError}
              onClick={props.onStartImport}
            >
              {props.isProcessing ? (
                <>
                  <Text
                    mr={2}
                    h={4}
                    w={4}
                    animate="spin"
                    rounded="full"
                    border={2}
                    borderColor="bpim-border"
                    borderTColor="white"
                  />
                  {props.processStatus}
                </>
              ) : (
                <>
                  <Box as={Upload} mr={2} h={4} w={4} />{" "}
                  {t("import.button.start")}
                </>
              )}
            </Button>
          </Box>
        </Flex>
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
    </Flex>
  );
};

export default ScoreImportView;

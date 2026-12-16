import { Trash2, Upload, AlertCircle, CheckCircle2 } from "lucide-react";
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
import { versionsOptions } from "@/constants/iidx/versionTitles";
import { towerDownloadUrl } from "@/constants/iidx/eamusementUrls";
import BookmarkletAccordion from "@/components/partials/common/Bookmarklet";
import { useTranslation } from "@/hooks/common/useTranslation";
import StepCard from "../StepCard";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

export interface TowerImportProps {
  csvData: string;
  setCsvData: (v: string) => void;
  selectedVersion: string[];
  setSelectedVersion: (v: string[]) => void;
  isProcessing: boolean;
  processStatus: string;
  onStartImport: () => void;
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
  isProcessing,
  processStatus,
  onStartImport,
}: TowerImportProps) => {
  const { t } = useTranslation();
  const isValid = csvData.trim() ? isValidTowerCsv(csvData) : null;

  return (
    <Flex direction="col" gap={6}>
      <StepCard
        step={1}
        title={
          <Box asChild fontSize="sm" fontWeight="bold" color="bpim-text">
            <Label htmlFor="tower-csv">
              {t("import.towerCsv.label")}(
              <Box
                as="a"
                href={towerDownloadUrl}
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
            id="tower-csv"
            placeholder={
              "プレー日,鍵盤,スクラッチ\n2026/04/20,14419,1296\n2026/04/18,85630,7091"
            }
            value={csvData}
            onChange={(e) => setCsvData(e.target.value)}
          />
        </Box>
        {csvData.trim() && (
          <Flex align="center" gap={1.5}>
            {isValid ? (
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
              color={isValid ? "bpim-success" : "bpim-danger"}
            >
              {isValid
                ? t("import.towerCsv.detected")
                : t("import.towerCsv.unsupported")}
            </Text>
          </Flex>
        )}
        <BookmarkletAccordion />
      </StepCard>

      <StepCard step={2} title={t("import.version.label")}>
        <Text as="p" fontSize="2xs" color="bpim-muted">
          {t("import.version.desc")}
        </Text>
        <Select
          value={selectedVersion[0]}
          onValueChange={(value) => setSelectedVersion([value])}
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
              onClick={() => setCsvData("")}
              disabled={!csvData || isProcessing}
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
              disabled={
                isProcessing ||
                !selectedVersion[0] ||
                (!!csvData.trim() && !isValid)
              }
              onClick={onStartImport}
            >
              {isProcessing ? (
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
                  {processStatus}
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
    </Flex>
  );
};

export default TowerImportView;

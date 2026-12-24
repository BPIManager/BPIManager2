import { useId } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardPaste,
  ExternalLink,
  Trash2,
  Upload,
} from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import InlineSpinner from "@/components/ui/complex/feedback/inline-spinner/inline-spinner";
import Notice from "@/components/ui/complex/feedback/notice/notice";
import CardFigure from "@/components/ui/complex/data/card-figure/card-figure";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import { FilterSelect } from "@/components/partials/common/ListControls/FilterControls";
import { versionsOptions } from "@/constants/iidx/versionTitles";
import { useTranslation } from "@/hooks/common/useTranslation";

/** 貼り付けたデータを読み取れたときの種類と件数 */
export interface DetectedCsv {
  label: string;
  count: number;
  unit: string;
  /** 件数に添える内訳 */
  note?: string;
}

interface ImportFormProps {
  title: string;
  /** CSV を手に入れる公式ページ */
  sourceUrl: string;
  placeholder: string;
  csvData: string;
  setCsvData: (v: string) => void;
  /** null は読み取れない形式 */
  detected: DetectedCsv | null;
  version: string;
  setVersion: (v: string) => void;
  /** 保存先と CSV の種類が合わないときの説明 */
  versionError?: string | null;
  /** 読み取れない形式のままでは実行させない */
  blockUnknown?: boolean;
  isProcessing: boolean;
  processStatus: string;
  onStartImport: () => void;
}

/** CSV の取り込み。未入力ならクリップボードから、貼り付け済みならその内容を取り込む */
const ImportForm = ({
  title,
  sourceUrl,
  placeholder,
  csvData,
  setCsvData,
  detected,
  version,
  setVersion,
  versionError,
  blockUnknown,
  isProcessing,
  processStatus,
  onStartImport,
}: ImportFormProps) => {
  const { t } = useTranslation();
  const id = useId();
  const hasInput = !!csvData.trim();
  const unreadable = hasInput && !detected;

  return (
    <DashCard as="section" gap={4}>
      <CardHeader
        title={title}
        inline
        actions={
          <Button variant="outline" size="sm" asChild>
            <a href={sourceUrl} target="_blank" rel="noopener noreferrer">
              {t("import.csv.openOfficial")}
              <Box as={ExternalLink} h={3.5} w={3.5} />
            </a>
          </Button>
        }
      />

      {detected ? (
        <Flex align="center" justify="between" gap={3}>
          <Flex direction="col" gap={2} flex={1} minW={0} role="status">
            <Flex align="center" gap={1}>
              <Box
                as={CheckCircle2}
                h={3.5}
                w={3.5}
                shrink={0}
                tone="success"
              />
              <Text textStyle="bodyStrong">{detected.label}</Text>
            </Flex>
            <CardFigure
              tone="primary"
              value={String(detected.count)}
              unit={detected.unit}
              label={detected.note}
            />
          </Flex>
          <Box asChild shrink={0}>
            <Button
              variant="ghostDanger"
              size="sm"
              onClick={() => setCsvData("")}
              disabled={isProcessing}
            >
              <Box as={Trash2} h={4} w={4} /> {t("import.button.clear")}
            </Button>
          </Box>
        </Flex>
      ) : (
        <Flex direction="col" gap={2}>
          <Box asChild h={28} pad="lg" textStyle="lead" numeric>
            <Textarea
              id={id}
              aria-label={title}
              aria-invalid={unreadable}
              placeholder={placeholder}
              value={csvData}
              onChange={(e) => setCsvData(e.target.value)}
            />
          </Box>
          {unreadable && (
            <Flex align="center" gap={1.5} role="status">
              <Box as={AlertCircle} h={3.5} w={3.5} shrink={0} tone="danger" />
              <Text textStyle="bodyStrong" tone="danger">
                {t("import.csv.unsupported")}
              </Text>
            </Flex>
          )}
        </Flex>
      )}

      <FilterSelect
        label={t("import.version.label")}
        value={version}
        onValueChange={setVersion}
        options={versionsOptions.map((v) => ({
          ...v,
          label: `${t("import.version.short")}: ${v.label}`,
        }))}
      />
      {versionError && <Notice tone="danger">{versionError}</Notice>}

      <Box asChild w="full" textStyle="strong" tone="onAccent">
        <Button
          size="lg"
          disabled={
            isProcessing || !!versionError || (blockUnknown && unreadable)
          }
          onClick={onStartImport}
        >
          {isProcessing ? (
            <>
              <InlineSpinner />
              {processStatus}
            </>
          ) : (
            <>
              <Box as={hasInput ? Upload : ClipboardPaste} h={4} w={4} />
              {t(hasInput ? "import.button.start" : "import.button.clipboard")}
            </>
          )}
        </Button>
      </Box>
    </DashCard>
  );
};

export default ImportForm;

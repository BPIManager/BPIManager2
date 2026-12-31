import { useMemo, useState } from "react";
import { CheckCircle2, ClipboardPaste, ExternalLink } from "lucide-react";
import type { ScoreImportProps } from "@/components/partials/common/Import/ScoreView";
import { Button } from "@/components/ui/button";
import ActionSteps, {
  type ActionStep,
} from "@/components/ui/complex/data/action-steps/action-steps";
import CardFigure from "@/components/ui/complex/data/card-figure/card-figure";
import Notice from "@/components/ui/complex/feedback/notice/notice";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import TileLoader from "@/components/ui/complex/media/tile-loader/tile-loader";
import SegmentedControl from "@/components/ui/complex/navigation/segmented-control/segmented-control";
import TextLink from "@/components/ui/complex/navigation/text-link/text-link";
import { iidxUrl } from "@/constants/iidx/eamusementUrls";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import { versionTitles } from "@/constants/iidx/versionTitles";
import { useIsNativeApp } from "@/hooks/common/useIsNativeApp";
import { useTranslation } from "@/hooks/common/useTranslation";
import { safeClipboardRead } from "@/utils/common/clipboard";
import { canImportInApp, startAppImport } from "@/utils/common/nativeApp";
import { countCsvSongs } from "@/utils/csv/countSongs";
import { detectCsvType } from "@/utils/csv/detect";

const INFINITAS = "INF";
const EXTERNAL = { target: "_blank", rel: "noopener noreferrer" } as const;
const RESULT_NOTEBOOK_URL = "https://github.com/kaktuswald/inf-notebook/wiki";
const DAKEN_COUNTER_URL = "https://github.com/dj-kata/inf_daken_counter_obsw";

interface RegisterCardProps {
  score: ScoreImportProps;
  onPaste: () => void;
}

/** CSV をコピーして戻り、中身を確かめて登録するまでを 1 枚で進めるカード */
const RegisterCard = ({ score, onPaste }: RegisterCardProps) => {
  const { t } = useTranslation();
  const { csvData, setCsvData, setSelectedVersion } = score;
  const version = score.selectedVersion[0];
  const count = useMemo(() => countCsvSongs(csvData), [csvData]);
  const [isOpened, setIsOpened] = useState(false);
  const [isFailed, setIsFailed] = useState(false);
  const isInApp = useIsNativeApp() && canImportInApp();

  const read = async () => {
    const csv = (await safeClipboardRead()) ?? "";
    const isReadable = !!countCsvSongs(csv)?.songs;
    setIsFailed(!isReadable);
    if (!isReadable) return;
    // 選んだ側と違う CSV でも、種類から保存先を決める
    const type = detectCsvType(csv);
    if (type !== "unknown")
      setSelectedVersion([type === "official" ? latestVersion : INFINITAS]);
    setCsvData(csv);
  };

  const exportStep: ActionStep =
    version === INFINITAS
      ? {
          title: t("firstScore.inf.title"),
          text: t("firstScore.inf.text"),
          action: (
            <Flex wrap="wrap" gapX={4} gapY={1} textStyle="lead">
              <TextLink href={RESULT_NOTEBOOK_URL} {...EXTERNAL}>
                {t("firstScore.inf.notebook")}
              </TextLink>
              <TextLink href={DAKEN_COUNTER_URL} {...EXTERNAL}>
                {t("firstScore.inf.counter")}
              </TextLink>
            </Flex>
          ),
        }
      : {
          title: t("firstScore.official.title"),
          text: t("firstScore.official.text"),
          done: isOpened,
          action: (
            <Button
              variant={isOpened ? "secondary" : "default"}
              size="cta"
              asChild
            >
              <a href={iidxUrl} onClick={() => setIsOpened(true)} {...EXTERNAL}>
                {t("firstScore.official.button")}
                <ExternalLink aria-hidden />
              </a>
            </Button>
          ),
        };

  return (
    <DashCard as="section" gap={4}>
      <Flex direction="col" gap={1}>
        <Text as="h2" textStyle="title">
          {t("firstScore.title")}
        </Text>
        <Text as="p" textStyle="body" prose tone="muted">
          {t("firstScore.scale")}
          <br />
          {t("firstScore.weight")}
        </Text>
      </Flex>

      {count?.songs ? (
        <FoundScores
          songs={count.songs}
          charts={count.charts}
          score={score}
          onRetry={() => setCsvData("")}
        />
      ) : (
        <>
          <SegmentedControl
            label={t("firstScore.source")}
            fullWidth
            value={version === INFINITAS ? INFINITAS : latestVersion}
            onChange={(v) => setSelectedVersion([v])}
            options={[
              { value: latestVersion as string, label: t("firstScore.arcade") },
              { value: INFINITAS, label: "INFINITAS" },
            ]}
          />
          {isInApp && version !== INFINITAS ? (
            <Flex direction="col" gap={3}>
              <Text as="p" textStyle="lead" prose>
                {t("firstScore.app.text")}
              </Text>
              <Button size="cta" onClick={() => startAppImport()}>
                {t("firstScore.app.button")}
              </Button>
            </Flex>
          ) : (
            <ActionSteps
              steps={[
                exportStep,
                {
                  title: t("firstScore.copy.title"),
                  text: t("firstScore.copy.text"),
                },
                {
                  title: t("firstScore.read.title"),
                  text: t("firstScore.read.text"),
                  action: (
                    <>
                      <Button
                        variant={
                          isOpened || version === INFINITAS
                            ? "default"
                            : "secondary"
                        }
                        size="cta"
                        onClick={read}
                      >
                        <ClipboardPaste aria-hidden />
                        {t("firstScore.read.button")}
                      </Button>
                      {isFailed && (
                        <Box role="alert">
                          <Notice tone="warning">
                            <Flex direction="col" align="start" gap={2}>
                              <p>{t("firstScore.read.failed")}</p>
                              <TextLink
                                as="button"
                                type="button"
                                variant="inline"
                                onClick={onPaste}
                              >
                                {t("firstScore.read.paste")}
                              </TextLink>
                            </Flex>
                          </Notice>
                        </Box>
                      )}
                    </>
                  ),
                },
              ]}
            />
          )}
        </>
      )}
    </DashCard>
  );
};

interface FoundScoresProps {
  songs: number;
  charts: number;
  score: ScoreImportProps;
  onRetry: () => void;
}

/** 読み取った曲数と保存先。ここで初めて登録する */
const FoundScores = ({ songs, charts, score, onRetry }: FoundScoresProps) => {
  const { t, tFormat } = useTranslation();
  const version = score.selectedVersion[0];
  return (
    <Flex direction="col" gap={4}>
      <Flex direction="col" gap={2} role="status">
        <Flex align="center" gap={1.5}>
          <Box as={CheckCircle2} h={4} w={4} tone="success" aria-hidden />
          <Text textStyle="heading">{t("firstScore.found.title")}</Text>
        </Flex>
        <CardFigure
          tone="primary"
          value={String(songs)}
          unit={t("import.csv.songUnit")}
          label={tFormat("import.csv.charts", { n: charts })}
        />
      </Flex>
      <Flex justify="between" gap={3}>
        <Text textStyle="body" tone="muted">
          {t("import.version.short")}
        </Text>
        <Text textStyle="bodyStrong">
          {versionTitles.find((v) => v.num === version)?.title ?? version}
        </Text>
      </Flex>
      <Flex direction="col" gap={2}>
        <Button
          size="cta"
          disabled={score.isProcessing}
          onClick={score.onStartImport}
        >
          {score.isProcessing ? (
            <>
              <TileLoader />
              {score.processStatus}
            </>
          ) : (
            t("firstScore.found.submit")
          )}
        </Button>
        <Button
          variant="secondary"
          size="cta"
          disabled={score.isProcessing}
          onClick={onRetry}
        >
          {t("firstScore.found.retry")}
        </Button>
      </Flex>
    </Flex>
  );
};

export default RegisterCard;

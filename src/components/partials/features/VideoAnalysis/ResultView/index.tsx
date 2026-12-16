import type { ReactNode } from "react";
import { Mail, RotateCcw } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { useFeedback } from "@/contexts/feedback/FeedbackContext";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { ChartRef } from "@/types/videoAnalysis/chart";
import type {
  PlaybackResult,
  PlaybackState,
} from "@/types/videoAnalysis/playback";
import type { SongCandidate } from "@/types/videoAnalysis/title";
import type { ScanResult } from "@/types/videoAnalysis/video";
import ExportPanel from "../ExportPanel";
import JudgeSummary from "../JudgeSummary";
import ResultBrowser from "../ResultBrowser";
import SongHeader from "../SongHeader";
import TallySection from "../TallySection";
import Box from "@/components/ui/complex/layout/box/box";
import StickyActionBar from "@/components/ui/complex/layout/sticky-action-bar/sticky-action-bar";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

type Props = {
  file: File;
  scan: ScanResult;
  result: PlaybackResult;
  candidates: SongCandidate[];
  judged: number | null;
  /** 統計への協力で送っている状態 */
  share: PlaybackState["share"];
  onChoose: (ref: ChartRef) => void;
  onReset: () => void;
  /** 画面の下に置く注意書き（プライバシーの一文・α版の注意） */
  notes: ReactNode;
};

/**
 * 解析の結果。曲と判定の内訳、判定の推移（ずれと小節ごとの失点）の下に、判定を重ねた譜面をメインで出す。
 * レーン別・パターン別の集計は開閉する欄（はじめは閉じる）、書き出しはモーダル。
 * 書き出しと別の動画の読み込みは、画面の下に固定したボタンから
 */
export default function ResultView({
  file,
  scan,
  result,
  candidates,
  judged,
  share,
  onChoose,
  onReset,
  notes,
}: Props) {
  const { t, tFormat } = useTranslation();
  const shareText =
    share?.status === "sending"
      ? tFormat("videoAnalysis.stats.sending", {
          n: Math.floor((share.sent / Math.max(1, share.total)) * 100),
        })
      : share?.status === "done"
        ? t("videoAnalysis.stats.sent")
        : share?.status === "error"
          ? t("videoAnalysis.stats.failed")
          : null;
  const feedback = useFeedback();
  const { song, difficulty } = result.ref;
  const report = () =>
    feedback.open({
      kind: "bug",
      target: `動画分析 ${window.location.href} (${song.title} ${difficulty} / ${file.name})`,
    });
  return (
    <Flex direction="col" gap={6}>
      <Flex direction="col" gap={8}>
        <SongHeader
          result={result}
          candidates={candidates}
          judged={judged}
          onChoose={onChoose}
        />
        <JudgeSummary analysis={result.analysis} />
        <ResultBrowser result={result} />
        <Box asChild rounded="xl" border borderColor="bpim-border" padX="lg">
          <Accordion type="single" collapsible>
            <AccordionItem value="tally">
              <Box asChild textStyle="heading">
                <AccordionTrigger>
                  {t("videoAnalysis.tally.title")}
                </AccordionTrigger>
              </Box>
              <AccordionContent>
                <Box padB="lg">
                  <TallySection result={result} />
                </Box>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </Box>
        {notes}
      </Flex>
      <StickyActionBar>
        <Flex wrap="wrap" align="center" justify="end" gap={2}>
          {shareText && (
            <Text as="p" mr="auto" textStyle="body" tone="muted" role="status">
              {shareText}
            </Text>
          )}
          <Button variant="ghost" onClick={report}>
            <Mail aria-hidden />
            {t("videoAnalysis.reportIssue")}
          </Button>
          <Button variant="ghost" onClick={onReset}>
            <RotateCcw aria-hidden />
            {t("videoAnalysis.reset")}
          </Button>
          <ExportPanel
            key={`${result.ref.song.tag}-${result.ref.difficulty}`}
            file={file}
            scan={scan}
            result={result}
          />
        </Flex>
      </StickyActionBar>
    </Flex>
  );
}

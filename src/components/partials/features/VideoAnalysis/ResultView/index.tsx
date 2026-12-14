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
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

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
    <>
      <Stack gap="5xl">
        <SongHeader
          result={result}
          candidates={candidates}
          judged={judged}
          onChoose={onChoose}
        />
        <JudgeSummary analysis={result.analysis} />
        <ResultBrowser result={result} />
        <Accordion
          type="single"
          collapsible
          className="rounded-xl border border-bpim-border px-4"
        >
          <AccordionItem value="tally">
            <AccordionTrigger className="text-sm font-bold">
              {t("videoAnalysis.tally.title")}
            </AccordionTrigger>
            <AccordionContent>
              <div className="pb-4">
                <TallySection result={result} />
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
        {notes}
      </Stack>
      {/* ページはこの外側の領域がスクロールするので、fixed ではなく sticky で下に留める（左のメニューにかぶらない） */}
      <div className="sticky bottom-0 z-30 -mx-3 -mb-4 mt-6 border-t border-bpim-border bg-bpim-surface/95 px-3 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur md:-mx-8 md:px-8 lg:-mx-16 lg:px-16">
        <Inline gap="md" wrap align="center" justify="end">
          {shareText && (
            <Text role="status" as="p" variant="supporting" marginEnd="auto">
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
        </Inline>
      </div>
    </>
  );
}

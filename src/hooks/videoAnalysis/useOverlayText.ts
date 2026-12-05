import { useTranslation } from "@/hooks/common/useTranslation";
import type { OverlayLabels } from "@/types/videoAnalysis/export";
import type { Highlight } from "@/types/videoAnalysis/summary";
import { useDeltaWords } from "./useDeltaFormat";
import { useHighlightText } from "./useHighlightText";

/** 書き出す動画に描く文字（画面の言語に合わせる）と、偏りのまとめを文にする関数 */
export function useOverlayText(): { labels: OverlayLabels; highlight: (h: Highlight) => string } {
  const { t } = useTranslation();
  const highlight = useHighlightText();
  const delta = useDeltaWords();
  return {
    labels: {
      lanesLost: t("videoAnalysis.overlay.lanesLost"),
      recentLost: t("videoAnalysis.overlay.recentLost"),
      measureChart: t("videoAnalysis.overlay.measureChart"),
      emptyPoorShort: t("videoAnalysis.overlay.emptyPoorShort"),
      emptyPoorLong: t("videoAnalysis.overlay.emptyPoorLong"),
      summaryTitle: t("videoAnalysis.overlay.summaryTitle"),
      scratch: t("videoAnalysis.lane.scratch"),
      key: t("videoAnalysis.overlay.key"),
      measure: t("videoAnalysis.overlay.measure"),
      beat: t("videoAnalysis.overlay.beat"),
      clipTitle: t("videoAnalysis.overlay.clipTitle"),
      clipRate: t("videoAnalysis.overlay.clipRate"),
      delta,
      estimateNote: t("videoAnalysis.timing.estimateNote"),
    },
    highlight,
  };
}

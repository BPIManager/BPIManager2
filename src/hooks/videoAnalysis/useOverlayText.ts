import { useTranslation } from "@/hooks/common/useTranslation";
import type { OverlayLabels } from "@/types/videoAnalysis/export";
import { useDeltaWords } from "./useDeltaFormat";

/** 書き出す動画に描く文字（画面の言語に合わせる） */
export function useOverlayText(): OverlayLabels {
  const { t } = useTranslation();
  const delta = useDeltaWords();
  return {
    lanesLost: t("videoAnalysis.overlay.lanesLost"),
    recentLost: t("videoAnalysis.overlay.recentLost"),
    measureChart: t("videoAnalysis.overlay.measureChart"),
    emptyPoorShort: t("videoAnalysis.overlay.emptyPoorShort"),
    emptyPoorLong: t("videoAnalysis.overlay.emptyPoorLong"),
    summaryTitle: t("videoAnalysis.overlay.summaryTitle"),
    summaryLanes: t("videoAnalysis.overlay.summaryLanes"),
    ringRecent: t("videoAnalysis.overlay.ringRecent"),
    ringWhole: t("videoAnalysis.overlay.ringWhole"),
    total: t("videoAnalysis.tally.total"),
    scratch: t("videoAnalysis.lane.scratch"),
    key: t("videoAnalysis.overlay.key"),
    measure: t("videoAnalysis.overlay.measure"),
    beat: t("videoAnalysis.overlay.beat"),
    clipTitle: t("videoAnalysis.overlay.clipTitle"),
    clipRate: t("videoAnalysis.overlay.clipRate"),
    delta,
    estimateNote: t("videoAnalysis.timing.estimateNote"),
  };
}

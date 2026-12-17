import { ELEMENT_LABELS } from "@bpim/chart-detect";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { Highlight } from "@/types/videoAnalysis/summary";

/** 偏りのまとめの 1 項目を、画面の言語の文にする関数 */
export function useHighlightText(): (h: Highlight) => string {
  const { t, tFormat } = useTranslation();
  const lane = (l: number) => (l === 0 ? t("videoAnalysis.lane.scratch") : tFormat("videoAnalysis.lane.key", { n: l }));
  return (h: Highlight) => {
    if (h.kind === "worstLane") return tFormat("videoAnalysis.highlight.worstLane", { lane: lane(h.lane), lost: h.lost, notes: h.notes });
    if (h.kind === "timingBias") return tFormat("videoAnalysis.highlight.timingBias", { lane: lane(h.lane), side: h.side.toUpperCase(), fast: h.fast, slow: h.slow });
    if (h.kind === "element") return tFormat("videoAnalysis.highlight.element", { element: ELEMENT_LABELS[h.element], rate: (h.rate * 100).toFixed(1), overall: (h.overall * 100).toFixed(1) });
    return tFormat("videoAnalysis.highlight.pattern", { pattern: t(`videoAnalysis.pattern.${h.pattern}`), rate: (h.rate * 100).toFixed(1) });
  };
}

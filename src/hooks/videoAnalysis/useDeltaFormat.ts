import { useTranslation } from "@/hooks/common/useTranslation";
import { formatDelta, type DeltaWords } from "@/lib/videoAnalysis/analysis/timing";
import type { Judge } from "@/types/videoAnalysis/domain";

/** 推定のずれの表記に使う言葉（画面の言語に合わせる） */
export function useDeltaWords(): DeltaWords {
  const { t } = useTranslation();
  return { approx: t("videoAnalysis.timing.approx") };
}

/** 推定のずれを「約+3ms」のような表記にする関数 */
export function useDeltaFormat(): (judge: Judge, deltaMs: number) => string {
  const words = useDeltaWords();
  return (judge, deltaMs) => formatDelta(judge, deltaMs, words);
}

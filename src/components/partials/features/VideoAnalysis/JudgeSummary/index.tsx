import { useTranslation } from "@/hooks/common/useTranslation";
import type { Analysis } from "@/types/videoAnalysis/analysis";
import { JUDGE_TEXT, TIMING_TEXT } from "@/constants/theme/judgeColors";
import { cn } from "@/lib/utils";

type Props = { analysis: Analysis };

/** 判定の内訳。EX スコアはカンマ区切りにしない */
export default function JudgeSummary({ analysis }: Props) {
  const { t } = useTranslation();
  const f = analysis.final;
  const miss = [...analysis.judged.values()].filter((j) => j.judge === "poor").length;
  const items: { label: string; value: number; tone?: string }[] = [
    { label: t("videoAnalysis.summary.ex"), value: f.pg * 2 + f.gr },
    { label: "PGREAT", value: f.pg },
    { label: "GREAT", value: f.gr, tone: JUDGE_TEXT.gr },
    { label: "GOOD", value: f.gd, tone: JUDGE_TEXT.gd },
    { label: "BAD", value: f.bd, tone: JUDGE_TEXT.bd },
    { label: t("videoAnalysis.summary.missPoor"), value: miss, tone: JUDGE_TEXT.poor },
    { label: t("videoAnalysis.summary.emptyPoor"), value: analysis.emptyPoor.length },
    { label: t("videoAnalysis.summary.missCount"), value: f.bd + f.pr },
    { label: "FAST", value: f.fast, tone: TIMING_TEXT.fast },
    { label: "SLOW", value: f.slow, tone: TIMING_TEXT.slow },
  ];
  return (
    <dl className="grid grid-cols-2 gap-2 sm:grid-cols-5">
      {items.map((it) => (
        <div key={it.label} className="flex flex-col gap-0.5 rounded-lg bg-bpim-surface-2 px-3 py-2">
          <dt className="text-xs text-bpim-muted">{it.label}</dt>
          <dd className={cn("font-mono text-lg font-bold tabular-nums", it.tone)}>{it.value}</dd>
        </div>
      ))}
    </dl>
  );
}

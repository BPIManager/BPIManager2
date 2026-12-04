import { useTranslation } from "@/hooks/common/useTranslation";
import type { Analysis } from "@/types/videoAnalysis/analysis";
import { JUDGE_TEXT, TIMING_TEXT } from "@/constants/theme/judgeColors";
import { cn } from "@/lib/utils";

type Props = { analysis: Analysis };

/**
 * 判定の内訳。EX スコアを大きく、判定の数を 1 列に並べ、FAST/SLOW はその割合の帯で示す。
 * EX スコアはカンマ区切りにしない
 */
export default function JudgeSummary({ analysis }: Props) {
  const { t } = useTranslation();
  const f = analysis.final;
  const miss = [...analysis.judged.values()].filter((j) => j.judge === "poor").length;
  const items: { label: string; value: number; tone?: string }[] = [
    { label: "PGREAT", value: f.pg },
    { label: "GREAT", value: f.gr, tone: JUDGE_TEXT.gr },
    { label: "GOOD", value: f.gd, tone: JUDGE_TEXT.gd },
    { label: "BAD", value: f.bd, tone: JUDGE_TEXT.bd },
    { label: t("videoAnalysis.summary.missPoor"), value: miss, tone: JUDGE_TEXT.poor },
    { label: t("videoAnalysis.summary.emptyPoor"), value: analysis.emptyPoor.length },
    { label: t("videoAnalysis.summary.missCount"), value: f.bd + f.pr },
  ];
  const timed = f.fast + f.slow;
  return (
    <section className="flex flex-col gap-5">
      <dl className="grid gap-6 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-end lg:gap-10">
        <div className="flex flex-col gap-1">
          <dt className="text-sm text-bpim-muted">{t("videoAnalysis.summary.ex")}</dt>
          <dd className="font-mono text-5xl font-black tabular-nums">{f.pg * 2 + f.gr}</dd>
        </div>
        <div className="grid grid-cols-4 gap-y-4 sm:grid-cols-7">
          {items.map((it) => (
            <div key={it.label} className="flex min-w-0 flex-col gap-1 border-l border-bpim-border pl-3">
              <dt className="truncate text-xs text-bpim-muted">{it.label}</dt>
              <dd className={cn("font-mono text-xl font-bold tabular-nums", it.tone)}>{it.value}</dd>
            </div>
          ))}
        </div>
      </dl>
      <div className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between text-sm font-bold">
          <span className={TIMING_TEXT.fast}>
            FAST <span className="font-mono tabular-nums">{f.fast}</span>
          </span>
          <span className={TIMING_TEXT.slow}>
            SLOW <span className="font-mono tabular-nums">{f.slow}</span>
          </span>
        </div>
        <div className="flex h-1.5 gap-0.5 overflow-hidden rounded-full bg-bpim-surface-2" aria-hidden>
          {timed > 0 && (
            <>
              <span className={cn("bg-current", TIMING_TEXT.fast)} style={{ flexGrow: f.fast }} />
              <span className={cn("bg-current", TIMING_TEXT.slow)} style={{ flexGrow: f.slow }} />
            </>
          )}
        </div>
      </div>
    </section>
  );
}

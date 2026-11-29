import { useTranslation } from "@/hooks/common/useTranslation";
import { JUDGE_TEXT, TIMING_TEXT } from "@/constants/theme/judgeColors";
import { cn } from "@/lib/utils";
import type { ViewFilter } from "./filters";

type Props = { value: ViewFilter; onChange: (v: ViewFilter) => void };

/** 一覧と譜面に出す判定の切り替え */
export default function FilterChips({ value, onChange }: Props) {
  const { t } = useTranslation();
  const chips: { key: keyof ViewFilter; label: string; tone: string }[] = [
    { key: "gr", label: "GREAT", tone: JUDGE_TEXT.gr },
    { key: "gd", label: "GOOD", tone: JUDGE_TEXT.gd },
    { key: "bd", label: "BAD", tone: JUDGE_TEXT.bd },
    { key: "poor", label: t("videoAnalysis.summary.missPoor"), tone: JUDGE_TEXT.poor },
    { key: "fast", label: "FAST", tone: TIMING_TEXT.fast },
    { key: "slow", label: "SLOW", tone: TIMING_TEXT.slow },
  ];
  return (
    <div className="flex flex-wrap gap-1.5" role="group" aria-label={t("videoAnalysis.browser.filters")}>
      {chips.map((c) => (
        <button
          key={c.key}
          type="button"
          aria-pressed={value[c.key]}
          onClick={() => onChange({ ...value, [c.key]: !value[c.key] })}
          className={cn(
            "rounded-full border border-bpim-border px-2.5 py-1 font-mono text-xs transition-colors focus-visible:outline-2 focus-visible:outline-bpim-primary",
            value[c.key] ? cn("bg-bpim-overlay", c.tone) : "text-bpim-muted opacity-60",
          )}
        >
          {c.label}
        </button>
      ))}
    </div>
  );
}

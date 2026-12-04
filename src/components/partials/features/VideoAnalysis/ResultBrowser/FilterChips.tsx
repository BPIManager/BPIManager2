import { Check, ListFilter } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import { JUDGE_TEXT, TIMING_TEXT } from "@/constants/theme/judgeColors";
import { cn } from "@/lib/utils";
import type { ViewFilter } from "./filters";

type Props = { value: ViewFilter; onChange: (v: ViewFilter) => void };

type Chip = { key: keyof ViewFilter; label: string; tone: string };

/** 絞り込みの 1 つの軸（見出しと、押すと入り・切りが変わるボタン） */
function Axis({ label, chips, value, onChange }: { label: string; chips: Chip[]; value: ViewFilter; onChange: (v: ViewFilter) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={label}>
      <span className="mr-0.5 text-xs text-bpim-muted">{label}</span>
      {chips.map((c) => (
        <button
          key={c.key}
          type="button"
          aria-pressed={value[c.key]}
          onClick={() => onChange({ ...value, [c.key]: !value[c.key] })}
          className={cn(
            "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-xs transition-colors focus-visible:outline-2 focus-visible:outline-bpim-primary",
            value[c.key] ? cn("border-current bg-bpim-overlay", c.tone) : "border-dashed border-bpim-border text-bpim-muted",
          )}
        >
          {value[c.key] && <Check className="h-3 w-3" aria-hidden />}
          {c.label}
        </button>
      ))}
    </div>
  );
}

/**
 * 一覧と譜面に出すノーツの絞り込み。判定と FAST/SLOW は別の軸なので、分けて並べる
 * （FAST/SLOW の絞り込みは、FAST/SLOW の付く GREAT・GOOD にだけ効く）
 */
export default function FilterChips({ value, onChange }: Props) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <span className="inline-flex items-center gap-1 text-xs font-bold">
        <ListFilter className="h-3.5 w-3.5" aria-hidden />
        {t("videoAnalysis.browser.filters")}
      </span>
      <Axis
        label={t("videoAnalysis.browser.filterJudge")}
        value={value}
        onChange={onChange}
        chips={[
          { key: "gr", label: "GREAT", tone: JUDGE_TEXT.gr },
          { key: "gd", label: "GOOD", tone: JUDGE_TEXT.gd },
          { key: "bd", label: "BAD", tone: JUDGE_TEXT.bd },
          { key: "poor", label: t("videoAnalysis.summary.missPoor"), tone: JUDGE_TEXT.poor },
        ]}
      />
      <span className="hidden h-4 w-px bg-bpim-border sm:block" aria-hidden />
      <Axis
        label={t("videoAnalysis.browser.filterTiming")}
        value={value}
        onChange={onChange}
        chips={[
          { key: "fast", label: "FAST", tone: TIMING_TEXT.fast },
          { key: "slow", label: "SLOW", tone: TIMING_TEXT.slow },
        ]}
      />
    </div>
  );
}

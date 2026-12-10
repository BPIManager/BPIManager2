import { cn } from "@/lib/utils";
import { getBpiColorStyle } from "@/constants/theme/bpiColor";
import { useTranslation } from "@/hooks/common/useTranslation";
import { journeyPct } from "@/utils/goals/progress";

export const MiniBpiChip = ({ bpi }: { bpi: number }) => {
  const { bg, color } = getBpiColorStyle(bpi);
  return (
    <span
      className="inline-flex items-center justify-center rounded px-1.5 py-0.5 font-mono text-xs font-bold"
      style={{ backgroundColor: bg, color }}
    >
      {bpi.toFixed(2)}
    </span>
  );
};

export const BpiJourneyBar = ({
  from,
  current,
  to,
  showAchievedState = true,
}: {
  from?: number;
  current: number;
  to: number;
  showAchievedState?: boolean;
}) => {
  const { t } = useTranslation();
  const pct = journeyPct(from ?? current, current, to);
  const isAchieved = showAchievedState && current >= to;

  return (
    <div className="flex w-full flex-col gap-1.5">
      <div className="relative h-2 w-full overflow-hidden rounded-full bg-bpim-muted/15">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-500",
            isAchieved ? "bg-bpim-success" : "bg-bpim-primary",
          )}
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="flex items-center justify-between gap-2">
        {from !== undefined && (
          <div className="flex flex-col items-start gap-0.5">
            <span className="text-[9px] font-bold uppercase tracking-wide text-bpim-subtle">
              {t("optimizer.bpiJourney.created")}
            </span>
            <MiniBpiChip bpi={from} />
          </div>
        )}
        <div className="flex flex-col items-center gap-0.5">
          <span
            className={cn(
              "text-[9px] font-bold uppercase tracking-wide",
              isAchieved ? "text-bpim-success" : "text-bpim-subtle",
            )}
          >
            {t("optimizer.bpiJourney.current")}
            {isAchieved
              ? ` (${t("dashboard.optimizerProgress.achieved")})`
              : ""}
          </span>
          <MiniBpiChip bpi={current} />
        </div>
        <div className="flex flex-col items-end gap-0.5">
          <span className="text-[9px] font-bold uppercase tracking-wide text-bpim-subtle">
            {t("optimizer.bpiJourney.target")}
          </span>
          <MiniBpiChip bpi={to} />
        </div>
      </div>
    </div>
  );
};

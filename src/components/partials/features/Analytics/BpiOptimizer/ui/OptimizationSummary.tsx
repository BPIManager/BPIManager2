import { ArrowRight, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { OptimizationResult } from "@/types/bpi-optimizer";
import BpiChip from "./BpiChip";
import { useTranslation } from "@/hooks/common/useTranslation";
import DashCard from "@/components/ui/complex/dash-card";
import Notice from "@/components/ui/complex/notice";

interface OptimizationSummaryProps {
  result: OptimizationResult;
}

const OptimizationSummary = ({ result }: OptimizationSummaryProps) => {
  const { t, tFormat } = useTranslation();
  const {
    currentTotalBpi,
    targetTotalBpi,
    achievable,
    alreadyAchieved,
    steps,
    autoAdjustmentNote,
    originalTargetTotalBpi,
    maxAchievableBpi,
  } = result;
  const finalBpi =
    steps.length > 0
      ? steps[steps.length - 1].cumulativeTotalBpi
      : currentTotalBpi;

  if (alreadyAchieved) {
    return (
      <Notice
        tone="success"
        icon={Sparkles}
        title={tFormat("optimizer.summary.alreadyAchieved", { bpi: targetTotalBpi })}
      />
    );
  }

  if (!achievable) {
    return (
      <div className="flex flex-col gap-3">
        <Notice
          tone="warning"
          title={tFormat("optimizer.summary.notAchievable", { bpi: targetTotalBpi })}
        >
          {maxAchievableBpi !== undefined && steps.length > 0 && (
            <p className="text-bpim-muted">
              {tFormat("optimizer.summary.maxAchievable", { count: steps.length, bpi: maxAchievableBpi.toFixed(2) })}
            </p>
          )}
          <p className="text-bpim-subtle">{t("optimizer.summary.tryMore")}</p>
        </Notice>
        {steps.length > 0 && (
          <DashCard className="p-4 flex flex-col gap-3">
            <p className="text-xs text-bpim-muted font-bold">
              {t("optimizer.summary.partialRoute")}
            </p>
            <div className="flex items-center gap-2 flex-wrap">
              <BpiChip bpi={currentTotalBpi} />
              <ArrowRight className="h-4 w-4 text-bpim-muted shrink-0" />
              <BpiChip bpi={finalBpi} />
              <Badge
                variant="outline"
                className="border-bpim-warning/50 text-bpim-warning text-xs"
              >
                {tFormat("optimizer.summary.remaining", { diff: (targetTotalBpi - finalBpi).toFixed(2) })}
              </Badge>
            </div>
            <p className="text-xs text-bpim-muted">
              {tFormat("optimizer.summary.bpiGain", { count: steps.length, gain: (finalBpi - currentTotalBpi).toFixed(2) })}
            </p>
          </DashCard>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {autoAdjustmentNote && (
        <Notice tone="primary" className="p-3">
          <p className="text-bpim-primary">
            {autoAdjustmentNote}
            {originalTargetTotalBpi !== undefined && (
              <span className="ml-1 text-bpim-muted">
                （{tFormat("optimizer.summary.originalTarget", { bpi: originalTargetTotalBpi.toFixed(2) })}）
              </span>
            )}
          </p>
        </Notice>
      )}
      <DashCard className="p-4 flex flex-col gap-4">
        <div className="flex items-center gap-2 flex-wrap">
          <BpiChip bpi={currentTotalBpi} />
          <ArrowRight className="h-4 w-4 text-bpim-muted shrink-0" />
          <BpiChip bpi={finalBpi} />
          {finalBpi >= targetTotalBpi ? (
            <Badge className="bg-bpim-success/20 text-bpim-success border-bpim-success/30 text-xs">
              {t("optimizer.summary.achieved")}
            </Badge>
          ) : (
            <Badge
              variant="outline"
              className="border-bpim-warning/50 text-bpim-warning text-xs"
            >
              {tFormat("optimizer.summary.remaining", { diff: (targetTotalBpi - finalBpi).toFixed(2) })}
            </Badge>
          )}
        </div>
        <p className="text-xs text-bpim-muted">
          {tFormat("optimizer.summary.bpiGain", { count: steps.length, gain: (finalBpi - currentTotalBpi).toFixed(2) })}
        </p>
      </DashCard>
    </div>
  );
};

export default OptimizationSummary;

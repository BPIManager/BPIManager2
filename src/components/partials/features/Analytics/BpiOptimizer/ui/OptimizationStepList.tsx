import { Badge } from "@/components/ui/badge";
import type { OptimizationResult } from "@/types/bpi-optimizer";
import OptimizationSummary from "./OptimizationSummary";
import OptimizationStepCard from "./OptimizationStepCard";
import ColdCategoryNotice from "./ColdCategoryNotice";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Stack, Grid, Inline } from "@/components/ui/complex/layout/layout";

interface OptimizationStepListProps {
  result: OptimizationResult;
}

const OptimizationStepList = ({ result }: OptimizationStepListProps) => {
  const { t } = useTranslation();
  const maxGain = Math.max(...result.steps.map((s) => s.bpiGain), 0.01);

  return (
    <Stack gap="xl">
      <OptimizationSummary result={result} />

      {result.coldCategories && result.coldCategories.length > 0 && (
        <ColdCategoryNotice coldCategories={result.coldCategories} />
      )}

      {result.steps.length > 0 && (
        <Grid gap="lg" columns={1}>
          <Inline gap="md" align="center" paddingX="md">
            <Badge
              variant="outline"
              className="text-xs border-bpim-border text-bpim-subtle"
            >
              {t("optimizer.steps.routeLabel")}
            </Badge>
          </Inline>
          {result.steps.map((step) => (
            <OptimizationStepCard
              key={`${step.songId}-${step.rank}`}
              step={step}
              maxGain={maxGain}
            />
          ))}
        </Grid>
      )}
    </Stack>
  );
};

export default OptimizationStepList;

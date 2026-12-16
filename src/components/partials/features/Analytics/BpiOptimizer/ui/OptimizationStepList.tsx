import { Badge } from "@/components/ui/badge";
import type { OptimizationResult } from "@/types/bpi-optimizer";
import OptimizationSummary from "./OptimizationSummary";
import OptimizationStepCard from "./OptimizationStepCard";
import ColdCategoryNotice from "./ColdCategoryNotice";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";

interface OptimizationStepListProps {
  result: OptimizationResult;
}

const OptimizationStepList = ({ result }: OptimizationStepListProps) => {
  const { t } = useTranslation();
  const maxGain = Math.max(...result.steps.map((s) => s.bpiGain), 0.01);

  return (
    <Flex direction="col" gap={4}>
      <OptimizationSummary result={result} />

      {result.coldCategories && result.coldCategories.length > 0 && (
        <ColdCategoryNotice coldCategories={result.coldCategories} />
      )}

      {result.steps.length > 0 && (
        <Grid cols={1} gap={3}>
          <Flex align="center" gap={2} padX="sm">
            <Box
              asChild
              textStyle="body"
              tone="subtle"
              borderColor="bpim-border"
            >
              <Badge variant="outline">{t("optimizer.steps.routeLabel")}</Badge>
            </Box>
          </Flex>
          {result.steps.map((step) => (
            <OptimizationStepCard
              key={`${step.songId}-${step.rank}`}
              step={step}
              maxGain={maxGain}
            />
          ))}
        </Grid>
      )}
    </Flex>
  );
};

export default OptimizationStepList;

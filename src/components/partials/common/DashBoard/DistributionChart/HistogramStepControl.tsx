import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/common/useTranslation";
import { ZoomIn, ZoomOut } from "lucide-react";
import Box from "@/components/ui/complex/layout/box/box";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

export interface StepControl {
  step: number;
  onStepFiner: () => void;
  onStepCoarser: () => void;
  canStepFiner: boolean;
  canStepCoarser: boolean;
}

const HistogramStepControl = ({
  step,
  onStepFiner,
  onStepCoarser,
  canStepFiner,
  canStepCoarser,
}: StepControl) => {
  const { t } = useTranslation();
  return (
    <Surface display="flex" variant="outline" align="center">
      <Box asChild rule="right">
        <Button
          shape="square"
          variant="ghost"
          size="icon-sm"
          onClick={onStepCoarser}
          disabled={!canStepCoarser}
          title={t("dashboard.distribution.zoomOut")}
        >
          <ZoomOut />
        </Button>
      </Box>
      <Text padX="sm" textStyle="bodyStrong" numeric tone="muted">
        {step}
      </Text>
      <Box asChild rule="left">
        <Button
          shape="square"
          variant="ghost"
          size="icon-sm"
          onClick={onStepFiner}
          disabled={!canStepFiner}
          title={t("dashboard.distribution.zoomIn")}
        >
          <ZoomIn />
        </Button>
      </Box>
    </Surface>
  );
};

export default HistogramStepControl;

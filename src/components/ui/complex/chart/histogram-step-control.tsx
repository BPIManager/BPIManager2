import { Button } from "@/components/ui/button";
import { ZoomIn, ZoomOut } from "lucide-react";
import Text from "@/components/ui/complex/typography/text";
import { Inline } from "@/components/ui/complex/layout/layout";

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
  coarserLabel,
  finerLabel,
}: StepControl & { coarserLabel: string; finerLabel: string }) => {
  return (
    <Inline gap="none" align="center" radius="md" border="default">
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={onStepCoarser}
        disabled={!canStepCoarser}
        borderSide="end"
        borderColor="default"
        title={coarserLabel}
        aria-label={coarserLabel}
        shape="joinedRight"
      >
        <ZoomOut />
      </Button>
      <Text paddingX="md" variant="muted-strong-small" tabular>
        {step}
      </Text>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={onStepFiner}
        disabled={!canStepFiner}
        borderSide="start"
        borderColor="default"
        title={finerLabel}
        aria-label={finerLabel}
        shape="joinedLeft"
      >
        <ZoomIn />
      </Button>
    </Inline>
  );
};

export default HistogramStepControl;

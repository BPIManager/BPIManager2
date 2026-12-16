import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/common/useTranslation";
import { ZoomIn, ZoomOut } from "lucide-react";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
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
    <Flex align="center" rounded="md" border borderColor="bpim-border">
      <Box asChild roundedR="none" borderR borderColor="bpim-border">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onStepCoarser}
          disabled={!canStepCoarser}
          title={t("dashboard.distribution.zoomOut")}
        >
          <ZoomOut />
        </Button>
      </Box>
      <Text
        px={2}
        fontSize="xs"
        fontWeight="bold"
        color="bpim-muted"
        tabularNums
      >
        {step}
      </Text>
      <Box asChild roundedL="none" borderL borderColor="bpim-border">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onStepFiner}
          disabled={!canStepFiner}
          title={t("dashboard.distribution.zoomIn")}
        >
          <ZoomIn />
        </Button>
      </Box>
    </Flex>
  );
};

export default HistogramStepControl;

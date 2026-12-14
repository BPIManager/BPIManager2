import { ArrowRight } from "lucide-react";
import BpiChip from "./BpiChip";
import { Inline } from "@/components/ui/complex/layout/layout";

const BpiChangeChips = ({
  fromBpi,
  toBpi,
  size = "xs",
}: {
  fromBpi: number;
  toBpi: number;
  size?: "xs" | "sm";
}) => (
  <Inline gap="md" align="center">
    <BpiChip bpi={fromBpi} size={size} />
    <ArrowRight className="h-3 w-3 text-bpim-primary/50" />
    <BpiChip bpi={toBpi} size={size} />
  </Inline>
);

export default BpiChangeChips;

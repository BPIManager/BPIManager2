import { ArrowRight } from "lucide-react";
import BpiChip from "./BpiChip";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

const BpiChangeChips = ({
  fromBpi,
  toBpi,
  size = "xs",
}: {
  fromBpi: number;
  toBpi: number;
  size?: "xs" | "sm";
}) => (
  <Flex align="center" gap={2}>
    <BpiChip bpi={fromBpi} size={size} />
    <Box as={ArrowRight} h={3} w={3} color="bpim-primary/50" />
    <BpiChip bpi={toBpi} size={size} />
  </Flex>
);

export default BpiChangeChips;

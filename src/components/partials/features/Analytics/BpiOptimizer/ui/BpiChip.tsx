import { getBpiColorStyle } from "@/constants/theme/bpiColor";
import Flex from "@/components/ui/complex/layout/box/flex";

const BpiChip = ({ bpi, size = "sm" }: { bpi: number; size?: "xs" | "sm" }) => {
  const { bg, color } = getBpiColorStyle(bpi);
  return (
    <Flex
      as="span"
      inline
      align="center"
      justify="center"
      rounded
      textStyle="bodyStrong"
      numeric
      padX={size === "xs" ? "xs" : "sm"}
      padY={size === "xs" ? "none" : "xs"}
      style={{ backgroundColor: bg, color }}
    >
      {bpi <= -15 ? "未" : bpi.toFixed(1)}
    </Flex>
  );
};

export default BpiChip;

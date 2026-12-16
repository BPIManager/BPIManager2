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
      fontFamily="mono"
      fontWeight="bold"
      px={size === "xs" ? 1 : 1.5}
      py={size === "xs" ? 0 : 0.5}
      fontSize="xs"
      style={{ backgroundColor: bg, color }}
    >
      {bpi <= -15 ? "未" : bpi.toFixed(1)}
    </Flex>
  );
};

export default BpiChip;

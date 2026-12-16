import { getBpiColorStyle } from "@/constants/theme/bpiColor";
import Surface from "@/components/ui/complex/layout/surface/surface";

const BpiChip = ({ bpi, size = "sm" }: { bpi: number; size?: "xs" | "sm" }) => {
  const { bg, color } = getBpiColorStyle(bpi);
  return (
    <Surface
      as="span"
      variant="ghost"
      shape="chip"
      display="inline-flex"
      align="center"
      justify="center"
      textStyle="bodyStrong"
      numeric
      padX={size === "xs" ? "xs" : "sm"}
      padY={size === "xs" ? "none" : "xs"}
      style={{ backgroundColor: bg, color }}
    >
      {bpi <= -15 ? "未" : bpi.toFixed(1)}
    </Surface>
  );
};

export default BpiChip;

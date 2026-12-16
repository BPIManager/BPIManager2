import BpiChipBase from "@/components/ui/complex/iidx/bpi-chip/bpi-chip";

/** 最適化の BPI。未プレイ（-15）は「未」と出す */
const BpiChip = ({ bpi, size = "sm" }: { bpi: number; size?: "xs" | "sm" }) => (
  <BpiChipBase bpi={bpi} size={size} digits={1}>
    {bpi <= -15 ? "未" : undefined}
  </BpiChipBase>
);

export default BpiChip;

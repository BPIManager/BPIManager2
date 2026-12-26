import { getBpiColorStyle } from "@/constants/theme/bpiColor";

export interface BpiTextProps {
  bpi: number;
  /** 小数の桁数 */
  digits?: number;
}

/** BPI の値を、高さに応じた色の文字で見せる。濃い色が地に沈まないよう、本文の色を少し混ぜる */
export default function BpiText({ bpi, digits = 2 }: BpiTextProps) {
  const { bg } = getBpiColorStyle(bpi);
  return (
    <span
      style={{ color: `color-mix(in srgb, ${bg} 75%, hsl(var(--bpim-text)))` }}
    >
      {bpi.toFixed(digits)}
    </span>
  );
}

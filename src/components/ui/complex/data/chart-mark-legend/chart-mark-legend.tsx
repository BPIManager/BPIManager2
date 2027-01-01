import { MARK_COLORS } from "@/constants/theme/elementColors";

export interface ChartMarkLegendProps {
  kind: keyof typeof MARK_COLORS;
}

/** 譜面の区間を囲む枠の凡例。色と線種を譜面側の枠に合わせる */
export default function ChartMarkLegend({ kind }: ChartMarkLegendProps) {
  return (
    <svg width="26" height="16" aria-hidden>
      <rect
        x="2"
        y="2"
        width="22"
        height="12"
        fill="none"
        strokeWidth="3"
        strokeDasharray={MARK_COLORS[kind].dash}
        className={MARK_COLORS[kind].stroke}
      />
    </svg>
  );
}

import type { ElementType } from "react";
import { cn } from "@/lib/utils";
import type { BoxProps } from "@/components/ui/complex/layout/box/box";
import Text from "@/components/ui/complex/layout/box/text";

/** 段階ごとの文字色。上の段ほど目立つ色にする（ランキングの順位・BPI の高さ等） */
const TIER = {
  /** 1 位・BPI 70 以上 */
  gold: "text-yellow-300",
  /** BPI 100 以上 */
  legend: "text-pink-400",
  /** 2 位 */
  silver: "text-bpim-muted",
  /** 3 位 */
  bronze: "text-bpim-warning",
  hot: "text-bpim-danger",
  warm: "text-bpim-warning",
  good: "text-bpim-success",
  base: "text-bpim-primary",
  /** 伸びが小さい */
  cool: "text-cyan-400",
  low: "text-bpim-muted",
  rest: "text-bpim-subtle",
} as const;

export type Tier = keyof typeof TIER;

/** 順位の色。1〜3 位を金・銀・銅にする */
export const podiumTier = (rank: number): Tier =>
  rank === 1 ? "gold" : rank === 2 ? "silver" : rank === 3 ? "bronze" : "rest";

/** BPI の高さの色 */
export const bpiTier = (bpi: number): Tier =>
  bpi >= 100
    ? "legend"
    : bpi >= 70
      ? "gold"
      : bpi >= 40
        ? "good"
        : bpi >= 0
          ? "base"
          : "low";

/** BPI の伸び幅の色 */
export const bpiGrowthTier = (diff: number): Tier =>
  diff >= 10
    ? "hot"
    : diff >= 5
      ? "warm"
      : diff >= 3
        ? "gold"
        : diff >= 1
          ? "good"
          : "cool";

export type TierTextProps<T extends ElementType = "span"> = Omit<
  BoxProps<T>,
  "tone"
> & { tier: Tier };

/** 段階の色で塗った文字。大きさは textStyle で選ぶ */
export default function TierText<T extends ElementType = "span">({
  tier,
  className,
  ...props
}: TierTextProps<T>) {
  return (
    <Text {...(props as BoxProps<T>)} className={cn(TIER[tier], className)} />
  );
}

import { cn } from "@/lib/utils";
import type {
  TendencyRank,
  TendencyVerdict,
} from "@/types/stats/elementTendency";
import { formatBpiGap } from "@/utils/stats/elementTendency";
import Text from "@/components/ui/complex/typography/text";
import { Inline } from "@/components/ui/complex/layout/layout";

const VERDICTS: Partial<
  Record<TendencyVerdict, { label: string; className: string }>
> = {
  strong: { label: "得意", className: "bg-bpim-info/20 text-bpim-info" },
  weak: { label: "苦手", className: "bg-bpim-warning/20 text-bpim-warning" },
};

/** 得意・苦手のラベル。どちらでもなければ何も出さない */
export function VerdictBadge({ verdict }: { verdict: TendencyVerdict | null }) {
  const v = verdict && VERDICTS[verdict];
  return v ? (
    <Text
      variant="inherit"
      as="span"
      className={cn(
        "shrink-0 rounded px-1.5 py-0.5 text-xs font-bold",
        v.className,
      )}
    >
      {v.label}
    </Text>
  ) : null;
}

/** ☆12 全体の平均 BPI との差の棒（中央が 0、右がプラス）。色は得意・苦手と判定したときだけ付ける */
export function GapBar({
  gap,
  verdict,
  max,
}: {
  gap: number | null;
  verdict: TendencyVerdict | null;
  max: number;
}) {
  const width = gap === null ? 0 : Math.min(Math.abs(gap) / max, 1) * 50;
  return (
    <Inline gap="lg" align="center">
      <Text className="@2xl:hidden" variant="supporting">
        BPI差
      </Text>
      <div className="relative h-2 flex-1 rounded-full bg-bpim-overlay">
        <div
          className={cn(
            "absolute inset-y-0",
            (gap ?? 0) >= 0
              ? "left-1/2 rounded-r-sm"
              : "right-1/2 rounded-l-sm",
            verdict === "strong"
              ? "bg-bpim-info"
              : verdict === "weak"
                ? "bg-bpim-warning"
                : "bg-bpim-muted",
          )}
          style={{ width: `${width}%` }}
        />
        <div className="absolute -inset-y-1 left-1/2 w-px bg-bpim-muted" />
      </div>
      <Text
        width="12"
        variant="strong-small"
        align="right"
        family="mono"
        noShrink
      >
        {gap === null ? "" : formatBpiGap(gap)}
      </Text>
    </Inline>
  );
}

/** 全ユーザーの中での順位 */
export function RankText({ rank, total }: TendencyRank) {
  if (rank === null)
    return (
      <Text variant="inherit" color="muted">
        -
      </Text>
    );
  return (
    <>
      <Text variant="inherit" weight="bold" color="text">
        {rank}位
      </Text>{" "}
      <Text variant="supporting">/ {total}人</Text>
    </>
  );
}

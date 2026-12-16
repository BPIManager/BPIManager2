import type {
  TendencyRank,
  TendencyVerdict,
} from "@/types/stats/elementTendency";
import { formatBpiGap } from "@/utils/stats/elementTendency";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Text from "@/components/ui/complex/layout/box/text";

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
      shrink={0}
      rounded
      padX="sm"
      padY="xs"
      textStyle="bodyStrong"
      className={v.className}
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
    <Flex align="center" gap={3}>
      <Text textStyle="body" tone="muted" display={{ "@2xl": "hidden" }}>
        BPI差
      </Text>
      <Swatch paint="track" position="relative" h={2} flex={1}>
        <Box
          position="absolute"
          insetY={0}
          left={(gap ?? 0) >= 0 ? "1/2" : undefined}
          roundedR={(gap ?? 0) >= 0 ? "sm" : undefined}
          right={(gap ?? 0) >= 0 ? undefined : "1/2"}
          roundedL={(gap ?? 0) >= 0 ? undefined : "sm"}
          bg={
            verdict === "strong"
              ? "bpim-info"
              : verdict === "weak"
                ? "bpim-warning"
                : "bpim-muted"
          }
          style={{ width: `${width}%` }}
        />
        <Swatch
          paint="muted"
          shape="square"
          position="absolute"
          insetY={-1}
          left="1/2"
          w="px"
        />
      </Swatch>
      <Text
        w={12}
        shrink={0}
        textAlign="right"
        textStyle="bodyStrong"
        numeric
        tone="default"
      >
        {gap === null ? "" : formatBpiGap(gap)}
      </Text>
    </Flex>
  );
}

/** 全ユーザーの中での順位 */
export function RankText({ rank, total }: TendencyRank) {
  if (rank === null) return <Text tone="muted">-</Text>;
  return (
    <>
      <Text textStyle="strong" tone="default">
        {rank}位
      </Text>{" "}
      <Text textStyle="body" tone="muted">
        / {total}人
      </Text>
    </>
  );
}

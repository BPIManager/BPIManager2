import { Swords, User } from "lucide-react";
import type {
  TendencyRank,
  TendencyVerdict,
} from "@/types/stats/elementTendency";
import { formatBpiGap } from "@/utils/stats/elementTendency";
import Flex from "@/components/ui/complex/layout/box/flex";
import GapBarBase from "@/components/ui/complex/data/gap-bar/gap-bar";
import VerdictBadge from "@/components/ui/complex/iidx/verdict-badge/verdict-badge";
import Text from "@/components/ui/complex/layout/box/text";
import Box from "@/components/ui/complex/layout/box/box";
import { useTranslation } from "@/hooks/common/useTranslation";

/** 比較で人を見分ける色とアイコン。レーダーの比較と同じく自分は青、相手は黄 */
export const SERIES = {
  me: { paint: "primary", icon: User },
  rival: { paint: "warning", icon: Swords },
} as const;
export type Series = keyof typeof SERIES;

/** 自分と相手の得意・苦手。相手がいるときは、どちらの判定かをアイコンで示す */
export function VerdictBadges({
  verdict,
  rival,
}: {
  verdict: TendencyVerdict | null;
  rival?: { verdict: TendencyVerdict | null; name: string };
}) {
  const { t } = useTranslation();
  if (!rival) return <VerdictBadge verdict={verdict} />;
  return (
    <Flex align="center" gap={1} wrap="wrap">
      <VerdictBadge
        verdict={verdict}
        icon={SERIES.me.icon}
        owner={t("page.rival.me")}
      />
      <VerdictBadge
        verdict={rival.verdict}
        icon={SERIES.rival.icon}
        owner={rival.name}
      />
    </Flex>
  );
}

/** ☆12 全体の平均 BPI との差の棒（中央が 0、右がプラス）。色は得意・苦手と判定したときだけ付ける */
export function GapBar({
  gap,
  verdict,
  max,
  series,
}: {
  gap: number | null;
  verdict: TendencyVerdict | null;
  max: number;
  /** 渡すと判定によらずその人の色で塗り、先頭にその人のアイコンを出す（比較用） */
  series?: Series;
}) {
  const { t } = useTranslation();
  return (
    <GapBarBase
      gap={gap}
      max={max}
      paint={
        series
          ? SERIES[series].paint
          : verdict === "strong"
            ? "info"
            : verdict === "weak"
              ? "warning"
              : "muted"
      }
      label={gap === null ? "" : formatBpiGap(gap)}
      leading={
        series ? (
          <Box
            as={SERIES[series].icon}
            h={3.5}
            w={3.5}
            shrink={0}
            tone={SERIES[series].paint}
            aria-hidden="true"
          />
        ) : (
          <Text textStyle="body" tone="muted" display={{ "@2xl": "hidden" }}>
            {t("tendency.gapShort")}
          </Text>
        )
      }
    />
  );
}

/** 全ユーザーの中での順位 */
export function RankText({ rank, total }: TendencyRank) {
  const { tFormat } = useTranslation();
  if (rank === null) return <Text tone="muted">-</Text>;
  return (
    <>
      <Text textStyle="strong" tone="default">
        {tFormat("tendency.rankOf", { rank })}
      </Text>{" "}
      <Text textStyle="body" tone="muted">
        {tFormat("tendency.rankTotal", { total })}
      </Text>
    </>
  );
}

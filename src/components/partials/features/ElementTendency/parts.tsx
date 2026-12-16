import type { LucideIcon } from "lucide-react";
import { Swords, User } from "lucide-react";
import type {
  TendencyRank,
  TendencyVerdict,
} from "@/types/stats/elementTendency";
import { formatBpiGap } from "@/utils/stats/elementTendency";
import Flex from "@/components/ui/complex/layout/box/flex";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Text from "@/components/ui/complex/layout/box/text";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Box from "@/components/ui/complex/layout/box/box";
import { useTranslation } from "@/hooks/common/useTranslation";

/** 比較で人を見分ける色とアイコン。レーダーの比較と同じく自分は青、相手は黄 */
export const SERIES = {
  me: { paint: "primary", icon: User },
  rival: { paint: "warning", icon: Swords },
} as const;
export type Series = keyof typeof SERIES;

const VERDICTS: Partial<
  Record<TendencyVerdict, { label: string; className: string }>
> = {
  strong: { label: "得意", className: "bg-bpim-info/20 text-bpim-info" },
  weak: { label: "苦手", className: "bg-bpim-warning/20 text-bpim-warning" },
};

/**
 * 得意・苦手のラベル。どちらでもなければ何も出さない
 * @param icon 誰の判定かを示すアイコン。owner は読み上げ用の名前
 */
export function VerdictBadge({
  verdict,
  icon,
  owner,
}: {
  verdict: TendencyVerdict | null;
  icon?: LucideIcon;
  owner?: string;
}) {
  const v = verdict && VERDICTS[verdict];
  return v ? (
    <Surface
      as="span"
      variant="ghost"
      padding="xs"
      display="inline-flex"
      align="center"
      gap={1}
      shrink={0}
      textStyle="bodyStrong"
      className={v.className}
    >
      {icon && <Box as={icon} h={3.5} w={3.5} aria-hidden="true" />}
      {owner && <Text srOnly>{owner}</Text>}
      {v.label}
    </Surface>
  ) : null;
}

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
  const paint = series && SERIES[series].paint;
  const width = gap === null ? 0 : Math.min(Math.abs(gap) / max, 1) * 50;
  return (
    <Flex align="center" gap={3}>
      {series ? (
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
          BPI差
        </Text>
      )}
      <Swatch paint="track" position="relative" h={2} flex={1}>
        <Swatch
          as="div"
          shape="bar"
          paint={
            paint ??
            (verdict === "strong"
              ? "info"
              : verdict === "weak"
                ? "warning"
                : "muted")
          }
          position="absolute"
          insetY={0}
          left={(gap ?? 0) >= 0 ? "1/2" : undefined}
          right={(gap ?? 0) >= 0 ? undefined : "1/2"}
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

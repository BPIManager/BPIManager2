import CardLead from "@/components/ui/complex/layout/card-lead/card-lead";
import DashCard, {
  type CardHue,
} from "@/components/ui/complex/layout/dash-card/dash-card";
import SegmentGauge from "@/components/ui/complex/data/segment-gauge/segment-gauge";
import Text from "@/components/ui/complex/layout/box/text";
import { useTranslation } from "@/hooks/common/useTranslation";

interface SelfRankCardProps {
  rank: number;
  total: number;
  hue: CardHue;
  title?: string;
  /** ダイアログ等、すでに面の上に置くとき。余白を付けない */
  inline?: boolean;
}

/** 自分の順位。ゲージは全体の中で自分より下にいる人の割合 */
const SelfRankCard = ({
  rank,
  total,
  hue,
  title,
  inline = false,
}: SelfRankCardProps) => {
  const { t, tFormat } = useTranslation();
  if (rank <= 0 || total <= 0) return null;
  return (
    <DashCard hue={hue} gap={3} padding={inline ? "none" : "default"}>
      <CardLead
        title={title ?? t("ranking.selfRank.label")}
        figure={{
          value: String(rank),
          unit: t("ranking.selfRank.suffix"),
          label: tFormat("songRankingList.topPct", {
            pct: ((rank / total) * 100).toFixed(1),
          }),
          sub: tFormat("ranking.selfRank.of", { total }),
        }}
      />
      <Text display="block" tone="primary">
        <SegmentGauge size="sm" segments={50} value={(total - rank) / total} />
      </Text>
    </DashCard>
  );
};

export default SelfRankCard;

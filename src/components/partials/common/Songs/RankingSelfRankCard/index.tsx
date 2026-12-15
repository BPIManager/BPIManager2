import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import { Inline } from "@/components/ui/complex/layout/layout";
import StatValue from "@/components/ui/complex/value/stat-value";
import Text from "@/components/ui/complex/typography/text";
import { useTranslation } from "@/hooks/common/useTranslation";

export default function RankingSelfRankCard({
  rank,
  totalCount,
  name,
}: {
  rank: number;
  totalCount: number;
  name?: string;
}) {
  const { t, tFormat, locale } = useTranslation();
  return (
    <DashboardCard>
      <Inline gap="md" align="center" justify="between">
        <Text variant="supporting">
          {t("ranking.selfRank.outOf")}
          {totalCount.toLocaleString(locale)}
          {t("ranking.selfRank.people")}
        </Text>
        <StatValue
          label={name != null ? tFormat("ranking.selfRank.userLabel", { name }) : t("ranking.selfRank.label")}
          value={rank.toLocaleString(locale)}
          unit={t("ranking.selfRank.suffix")}
          valueClassName="text-bpim-primary"
        />
      </Inline>
    </DashboardCard>
  );
}

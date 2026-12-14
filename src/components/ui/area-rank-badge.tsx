import AreaRank from "@/components/ui/complex/value/area-rank";
import { useTranslation } from "@/hooks/common/useTranslation";

interface AreaRankBadgeProps {
  area: string;
  areaRank: number;
  totalInArea: number;
}

export const AreaRankBadge = ({ area, areaRank, totalInArea }: AreaRankBadgeProps) => {
  const { t, tFormat } = useTranslation();
  return (
    <AreaRank
      area={area}
      rank={areaRank}
      total={totalInArea}
      details={{
        summary: tFormat("profile.areaRank.tooltip", { area, rank: areaRank, total: totalInArea }),
        notes: [t("profile.areaRank.officialNote"), t("profile.areaRank.exclusionNote")],
        ranking: { href: `/ranking/global?area=${encodeURIComponent(area)}`, label: t("profile.areaRank.viewLink") },
      }}
    />
  );
};

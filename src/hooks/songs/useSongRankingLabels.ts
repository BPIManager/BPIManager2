import { useTranslation } from "@/hooks/common/useTranslation";

export function useSongRankingLabels() {
  const { t } = useTranslation();
  return {
    privateUser: t("common.privateUser"),
    you: t("common.you"),
    viewing: t("songDetail.rivals.viewing"),
    compareTarget: t("songDetail.compareTarget"),
    player: t("ranking.column.player"),
    difference: t("common.difference"),
  };
}

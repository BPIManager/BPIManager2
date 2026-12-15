import { memo } from "react";
import PlayerRankingRow, { RankingStat } from "@/components/ui/complex/row/player-ranking-row";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { TowerRankingEntry } from "@/types/users/ranking";
import Text from "@/components/ui/complex/typography/text";
import { Inline } from "@/components/ui/complex/layout/layout";

interface TowerRankingRowProps {
  entry: TowerRankingEntry;
  onClick?: (userId: string) => void;
}

const TowerRankingRowComponent = ({ entry, onClick }: TowerRankingRowProps) => {
  const { t, locale } = useTranslation();
  return (
    <PlayerRankingRow
      entry={entry}
      privateLabel={t("common.privateUser")}
      onSelect={onClick}
      details={entry.iidxId && <Text variant="caption">{entry.iidxId}</Text>}
    >
      <Inline gap="sm" align="center" noShrink>
        <RankingStat label={t("towerRanking.kind.total")} value={entry.totalCount.toLocaleString(locale)} />
        <RankingStat label={t("dashboard.iidxTower.key")} value={entry.keyCount.toLocaleString(locale)} tone="primary" />
        <RankingStat label={t("dashboard.iidxTower.scratch")} value={entry.scratchCount.toLocaleString(locale)} tone="warning" />
      </Inline>
    </PlayerRankingRow>
  );
};

const TowerRankingRow = memo(TowerRankingRowComponent);

export default TowerRankingRow;

import { memo } from "react";
import PlayerRankingRow, { RankingStat } from "@/components/ui/complex/row/player-ranking-row";
import ArenaClassBadge from "@/components/ui/complex/value/arena-class-badge";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { TopRankersRankingEntry } from "@/types/users/ranking";

interface TopRankersRankingRowProps {
  entry: TopRankersRankingEntry;
  onClick?: (userId: string) => void;
}

const TopRankersRankingRowComponent = ({
  entry,
  onClick,
}: TopRankersRankingRowProps) => {
  const { t, locale } = useTranslation();
  return (
    <PlayerRankingRow
      entry={entry}
      privateLabel={t("common.privateUser")}
      onSelect={onClick}
      details={entry.arenaClass && <ArenaClassBadge arenaClass={entry.arenaClass} />}
    >
      <RankingStat label={t("ranking.topRankers.holdCount")} value={entry.holdCount.toLocaleString(locale)} />
    </PlayerRankingRow>
  );
};

const TopRankersRankingRow = memo(TopRankersRankingRowComponent);

export default TopRankersRankingRow;

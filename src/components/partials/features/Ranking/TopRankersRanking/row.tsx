import { memo } from "react";
import ArenaClassBadge from "@/components/ui/complex/iidx/arena-class-badge/arena-class-badge";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { TopRankersRankingEntry } from "@/types/users/ranking";
import UserRankRow, {
  RankValue,
} from "@/components/ui/complex/user/user-rank-row/user-rank-row";

interface TopRankersRankingRowProps {
  entry: TopRankersRankingEntry;
  onClick?: (userId: string) => void;
}

const TopRankersRankingRowComponent = ({
  entry,
  onClick,
}: TopRankersRankingRowProps) => {
  const { t } = useTranslation();
  return (
    <UserRankRow
      rank={entry.rank}
      name={entry.userName}
      src={entry.profileImage}
      locked={entry.isPublic === 0 && !entry.isSelf}
      self={entry.isSelf}
      density="compact"
      sub={
        entry.arenaClass && (
          <ArenaClassBadge arenaClass={entry.arenaClass} size="sm" />
        )
      }
      onClick={onClick ? () => onClick(entry.userId) : undefined}
    >
      <RankValue label={t("ranking.topRankers.holdCount")}>
        {entry.holdCount.toLocaleString()}
      </RankValue>
    </UserRankRow>
  );
};

const TopRankersRankingRow = memo(TopRankersRankingRowComponent);

export default TopRankersRankingRow;

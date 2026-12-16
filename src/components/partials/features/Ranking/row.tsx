import { memo } from "react";
import type { RankingEntry } from "@/types/users/ranking";
import ArenaClassBadge from "@/components/ui/complex/iidx/arena-class-badge/arena-class-badge";
import BpiChip from "@/components/ui/complex/iidx/bpi-chip/bpi-chip";
import UserRankRow from "@/components/ui/complex/user/user-rank-row/user-rank-row";

interface RankingRowProps {
  entry: RankingEntry;
  onClick?: (userId: string) => void;
  style?: React.CSSProperties;
}

const RankingRowComponent = ({ entry, onClick, style }: RankingRowProps) => (
  <UserRankRow
    rank={entry.rank}
    name={entry.userName}
    src={entry.profileImage}
    locked={entry.isPublic === 0 && !entry.isSelf}
    self={entry.isSelf}
    sub={
      entry.arenaClass && (
        <ArenaClassBadge arenaClass={entry.arenaClass} size="sm" />
      )
    }
    onClick={onClick ? () => onClick(entry.userId) : undefined}
    style={style}
  >
    <BpiChip bpi={entry.totalBpi} variant="outline" />
  </UserRankRow>
);

const RankingRow = memo(RankingRowComponent);

export default RankingRow;

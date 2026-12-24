import { memo } from "react";
import type { RankingEntry } from "@/types/users/ranking";
import ArenaClassBadge from "@/components/ui/complex/iidx/arena-class-badge/arena-class-badge";
import UserRankRow, {
  RankValue,
} from "@/components/ui/complex/user/user-rank-row/user-rank-row";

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
    sub={entry.arenaClass && <ArenaClassBadge arenaClass={entry.arenaClass} />}
    onClick={onClick ? () => onClick(entry.userId) : undefined}
    style={style}
  >
    <RankValue lead>{entry.totalBpi.toFixed(2)}</RankValue>
  </UserRankRow>
);

const RankingRow = memo(RankingRowComponent);

export default RankingRow;

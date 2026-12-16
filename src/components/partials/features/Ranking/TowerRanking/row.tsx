import { memo } from "react";
import type { TowerRankingEntry } from "@/types/users/ranking";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import UserRankRow, {
  RankValue,
} from "@/components/ui/complex/user/user-rank-row/user-rank-row";

interface TowerRankingRowProps {
  entry: TowerRankingEntry;
  onClick?: (userId: string) => void;
}

const TowerRankingRowComponent = ({ entry, onClick }: TowerRankingRowProps) => (
  <UserRankRow
    rank={entry.rank}
    name={entry.userName}
    src={entry.profileImage}
    locked={entry.isPublic === 0 && !entry.isSelf}
    self={entry.isSelf}
    density="compact"
    sub={
      entry.iidxId && (
        <Text textStyle="caption" tone="muted">
          {entry.iidxId}
        </Text>
      )
    }
    onClick={onClick ? () => onClick(entry.userId) : undefined}
  >
    <Flex align="center" gap={1} shrink={0}>
      <RankValue label="合計">{entry.totalCount.toLocaleString()}</RankValue>
      <RankValue label="鍵盤" tone="primary">
        {entry.keyCount.toLocaleString()}
      </RankValue>
      <RankValue label="スクラッチ" tone="warning">
        {entry.scratchCount.toLocaleString()}
      </RankValue>
    </Flex>
  </UserRankRow>
);

const TowerRankingRow = memo(TowerRankingRowComponent);

export default TowerRankingRow;

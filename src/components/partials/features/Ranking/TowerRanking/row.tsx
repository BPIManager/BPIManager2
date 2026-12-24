import { memo } from "react";
import type { TowerRankingEntry } from "@/types/users/ranking";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import { useTranslation } from "@/hooks/common/useTranslation";
import UserRankRow, {
  RankValue,
} from "@/components/ui/complex/user/user-rank-row/user-rank-row";

export type TowerType = "total" | "key" | "scratch";
const TYPES: TowerType[] = ["total", "key", "scratch"];

interface TowerRankingRowProps {
  entry: TowerRankingEntry;
  /** 並び順に使っている値。大きく出す */
  sortBy: TowerType;
  onClick?: (userId: string) => void;
}

const TowerRankingRowComponent = ({
  entry,
  sortBy,
  onClick,
}: TowerRankingRowProps) => {
  const { t } = useTranslation();
  const counts: Record<TowerType, number> = {
    total: entry.totalCount,
    key: entry.keyCount,
    scratch: entry.scratchCount,
  };
  const rest = TYPES.filter((type) => type !== sortBy);
  return (
    <UserRankRow
      rank={entry.rank}
      name={entry.userName}
      src={entry.profileImage}
      locked={entry.isPublic === 0 && !entry.isSelf}
      self={entry.isSelf}
      density="compact"
      sub={
        <Flex gap={2} numeric>
          {rest.map((type) => (
            <Text key={type} textStyle="caption" tone="muted">
              {t(`tower.col.${type}`)} {counts[type].toLocaleString()}
            </Text>
          ))}
        </Flex>
      }
      onClick={onClick ? () => onClick(entry.userId) : undefined}
    >
      <RankValue lead>{counts[sortBy].toLocaleString()}</RankValue>
    </UserRankRow>
  );
};

const TowerRankingRow = memo(TowerRankingRowComponent);

export default TowerRankingRow;

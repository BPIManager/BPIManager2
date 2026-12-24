import type { BatchDetailItem } from "@/types/logs/batchDetail";
import VersusItem from "../LogRanking/versusItem";

interface RankItemProps {
  item: BatchDetailItem;
  isSharing?: boolean;
  onClick: () => void;
}

/** 他のバージョンの自分のスコアとの差。古いバージョンから並べる */
const VersionOvertakeRankItem = ({
  item,
  isSharing,
  onClick,
}: RankItemProps) => {
  const { versionOvertaken = [] } = item;
  if (versionOvertaken.length === 0) return null;

  return (
    <VersusItem
      item={item}
      isSharing={isSharing}
      onClick={onClick}
      opponents={versionOvertaken
        .slice()
        .sort((a, b) => Number(a.targetVersion) - Number(b.targetVersion))
        .map((v) => ({
          key: v.targetVersion,
          name: v.targetVersionLabel,
          score: v.targetScore,
          diff: v.diff,
        }))}
    />
  );
};

export default VersionOvertakeRankItem;

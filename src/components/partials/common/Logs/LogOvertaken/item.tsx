import type { BatchDetailItem } from "@/types/logs/batchDetail";
import UserAvatar from "@/components/ui/complex/user/user-avatar/user-avatar";
import { useTranslation } from "@/hooks/common/useTranslation";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import VersusItem from "../LogRanking/versusItem";

interface RankItemProps {
  item: BatchDetailItem;
  isSharing?: boolean;
  onClick: () => void;
}

/** この更新で抜いたライバル。差の小さい順に並べる */
const OvertakeRankItem = ({ item, isSharing, onClick }: RankItemProps) => {
  const { t, tFormat } = useTranslation();
  const { current, overtaken = [], rivalRankInfo } = item;

  if (overtaken.length === 0) return null;

  const rank = (n: number) => `${n}${t("logs.rank.rankUnit")}`;

  return (
    <VersusItem
      item={item}
      isSharing={isSharing}
      onClick={onClick}
      note={
        rivalRankInfo && (
          <Text textStyle="caption" tone="muted">
            {tFormat("logs.rank.totalRivalsOf", {
              count: rivalRankInfo.totalRivals + 1,
            })}{" "}
            <Text textStyle="strong" tone="default">
              {rank(rivalRankInfo.myRankAfter)}
            </Text>{" "}
            ({t("share.card.prev")} {rank(rivalRankInfo.myRankBefore)})
          </Text>
        )
      }
      opponents={overtaken
        .map((r) => ({
          key: r.rivalUserId,
          score: r.rivalScore,
          diff: current.exScore - r.rivalScore,
          name: (
            <Flex as="span" align="center" gap={1.5} minW={0}>
              <UserAvatar
                name={r.rivalName}
                src={r.rivalProfileImage ?? undefined}
                size={5}
              />
              <Text truncate>{r.rivalName}</Text>
            </Flex>
          ),
        }))
        .sort((a, b) => a.diff - b.diff)}
    />
  );
};

export default OvertakeRankItem;

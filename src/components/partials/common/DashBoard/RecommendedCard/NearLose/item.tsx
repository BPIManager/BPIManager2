import CompactSongRow from "@/components/ui/complex/iidx/compact-song-row/compact-song-row";
import { NearLoseSongItem } from "@/types/stats/nearLose";
import UserAvatar from "@/components/ui/complex/user/user-avatar/user-avatar";
import { useTranslation } from "@/hooks/common/useTranslation";

interface NearLoseRankItemProps {
  item: NearLoseSongItem;
  onClick: () => void;
}

const NearLoseRankItem = ({ item, onClick }: NearLoseRankItemProps) => {
  const { t } = useTranslation();
  return (
    <CompactSongRow
      title={item.title}
      difficulty={String(item.difficulty)}
      sub={item.rival.userName}
      accent="warning"
      onClick={onClick}
      leading={
        <UserAvatar
          name={item.rival.userName}
          src={item.rival.profileImage ? String(item.rival.profileImage) : null}
          size={8}
          frame="default"
        />
      }
      values={[
        { label: "My EX", value: item.exScore },
        {
          label: t("dashboard.ranking.toBeat"),
          value: `${item.exDiff}${t("dashboard.ranking.scoreUnit")}`,
          tone: "warning",
          lead: true,
        },
      ]}
    />
  );
};

export default NearLoseRankItem;

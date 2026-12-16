import CompactSongRow from "@/components/ui/complex/iidx/compact-song-row/compact-song-row";
import { NearLoseSongItem } from "@/types/stats/nearLose";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";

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
        <Box asChild h={8} w={8} shrink={0}>
          <Avatar>
            <AvatarImage
              src={String(item.rival.profileImage || "")}
              alt={item.rival.userName}
            />
            <Box asChild textStyle="caption">
              <AvatarFallback>
                {item.rival.userName.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Box>
          </Avatar>
        </Box>
      }
      values={[
        { label: "My EX", value: item.exScore },
        {
          label: t("dashboard.ranking.toBeat"),
          value: `${item.exDiff}${t("dashboard.ranking.scoreUnit")}`,
          tone: "warning",
        },
      ]}
    />
  );
};

export default NearLoseRankItem;

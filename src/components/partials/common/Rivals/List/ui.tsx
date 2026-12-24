import { formatIIDXId } from "@/utils/common/formatIidxId";
import { RivalSummaryResult } from "@/types/social/rival";
import { useTranslation } from "@/hooks/common/useTranslation";
import CardFigure from "@/components/ui/complex/data/card-figure/card-figure";
import VersusBar from "@/components/ui/complex/data/versus-bar/versus-bar";
import UserCardFrame from "@/components/ui/complex/user/user-card-frame/user-card-frame";
import UserCardHead from "@/components/partials/common/UserList/Card/head";
import dayjs from "@/lib/dayjs";

const RivalSummaryCard = ({
  rival,
  onClick,
}: {
  rival: RivalSummaryResult;
  onClick: () => void;
}) => {
  const { t } = useTranslation();
  const { stats, totalBpi, userName, lastUpdated } = rival;
  const margin = stats.win - stats.lose;

  return (
    <UserCardFrame
      onClick={onClick}
      label={userName}
      role={rival.role?.role}
      hue="rival"
    >
      <UserCardHead
        user={rival}
        sub={formatIIDXId(rival.iidxId || "")}
        radar={rival.radar}
        viewerRadar={rival.viewerRadar}
      >
        <CardFigure
          size="sm"
          value={margin > 0 ? `+${margin}` : String(margin)}
          tone={margin > 0 ? "primary" : "default"}
          label={t(
            margin > 0
              ? "rivals.card.ahead"
              : margin < 0
                ? "rivals.card.behind"
                : "rivals.card.even",
          )}
          sub={lastUpdated && dayjs(lastUpdated).fromNow()}
          aside={[
            {
              label: t("profile.sidebar.totalBpi"),
              value: (totalBpi ?? -15).toFixed(2),
            },
          ]}
        />
      </UserCardHead>
      <VersusBar win={stats.win} draw={stats.draw} lose={stats.lose} />
    </UserCardFrame>
  );
};

export default RivalSummaryCard;

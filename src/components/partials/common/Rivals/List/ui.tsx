import { formatIIDXId } from "@/utils/common/formatIidxId";
import { RivalSummaryResult } from "@/types/social/rival";
import { getBpiColorStyle } from "@/constants/theme/bpiColor";
import { useTranslation } from "@/hooks/common/useTranslation";
import CardFigure from "@/components/ui/complex/data/card-figure/card-figure";
import StackedBar from "@/components/ui/complex/data/stacked-bar/stacked-bar";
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
  const { t, tFormat } = useTranslation();
  const { stats, totalBpi, userName, lastUpdated } = rival;
  const margin = stats.win - stats.lose;

  return (
    <UserCardFrame
      onClick={onClick}
      label={userName}
      stripeColor={getBpiColorStyle(totalBpi ?? -15).bg}
      role={rival.role?.role}
      hue="rival"
    >
      <UserCardHead
        user={rival}
        sub={formatIIDXId(rival.iidxId || "")}
        radar={rival.radar}
        viewerRadar={rival.viewerRadar}
      />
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
        sub={[
          tFormat("dashboard.figure.songs", { count: stats.totalCount }),
          lastUpdated && dayjs(lastUpdated).fromNow(),
        ]
          .filter(Boolean)
          .join(" · ")}
        aside={[
          {
            label: t("profile.sidebar.totalBpi"),
            value: (totalBpi ?? -15).toFixed(2),
          },
        ]}
      />
      <StackedBar
        midline
        segments={[
          { count: stats.win, tone: "primary" },
          { count: stats.draw, tone: "neutral" },
          { count: stats.lose, tone: "overlay" },
        ]}
      />
    </UserCardFrame>
  );
};

export default RivalSummaryCard;

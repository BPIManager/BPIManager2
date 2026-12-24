import { formatIIDXId } from "@/utils/common/formatIidxId";
import dayjs from "@/lib/dayjs";
import { useTranslation } from "@/hooks/common/useTranslation";
import { getBpiColorStyle } from "@/constants/theme/bpiColor";
import CardFigure from "@/components/ui/complex/data/card-figure/card-figure";
import UserCardFrame from "@/components/ui/complex/user/user-card-frame/user-card-frame";
import UserCardHead from "./head";
import type { RecommendedUser } from "@/types/users/list";
import Text from "@/components/ui/complex/layout/box/text";

const UserRecommendationCard = ({
  user,
  viewerRadar,
  viewerTotalBpi,
  currentSort = "totalBpi",
  onClick,
}: {
  user: RecommendedUser & {
    radar: Record<string, number>;
    profileText?: string | null;
  };
  viewerRadar: Record<string, number | { totalBpi: number }>;
  viewerTotalBpi: number;
  currentSort?: string;
  onClick: () => void;
}) => {
  const { t } = useTranslation();
  const isTotalBpi = currentSort === "totalBpi";
  const key = currentSort.toUpperCase();

  const displayValue = isTotalBpi ? user.totalBpi : (user.radar[key] ?? -15);

  const radarVal = viewerRadar[key];
  const viewerCompareValue = isTotalBpi
    ? viewerTotalBpi
    : ((typeof radarVal === "object" && radarVal !== null
        ? radarVal.totalBpi
        : radarVal) ?? -15);

  const diff = displayValue - viewerCompareValue;

  return (
    <UserCardFrame
      onClick={onClick}
      label={user.userName}
      stripeColor={getBpiColorStyle(user.totalBpi).bg}
      role={user.role?.role}
      hue={isTotalBpi ? "growth" : "radar"}
    >
      <UserCardHead
        user={user}
        sub={formatIIDXId(user.iidxId)}
        radar={user.radar}
        viewerRadar={viewerRadar}
      />
      <CardFigure
        size="sm"
        value={displayValue.toFixed(2)}
        tone="primary"
        label={isTotalBpi ? t("profile.sidebar.totalBpi") : `${key} BPI`}
        sub={user.updatedAt ? dayjs(user.updatedAt).fromNow() : "-"}
        aside={[
          {
            label: t("rivals.card.diffFromMe"),
            value: `${diff > 0 ? "+" : ""}${diff.toFixed(2)}`,
            tone: diff > 0 ? "warning" : "default",
          },
        ]}
      />
      {user.profileText && (
        <Text
          as="p"
          lineClamp={{ base: 1, md: 2 }}
          textStyle="caption"
          prose
          tone="muted"
        >
          {user.profileText}
        </Text>
      )}
    </UserCardFrame>
  );
};

export default UserRecommendationCard;

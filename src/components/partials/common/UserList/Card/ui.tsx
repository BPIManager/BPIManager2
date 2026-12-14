import dayjs from "@/lib/dayjs";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { RecommendedUser } from "@/types/users/list";
import RivalCard from "@/components/ui/complex/card/rival-card";
import RoleBadge from "@/components/partials/common/Badge/UserRole";

export default function UserRecommendationCard({ user, viewerRadar, viewerTotalBpi, currentSort = "totalBpi", onClick }: {
  user: RecommendedUser & { radar: Record<string, number>; profileText?: string | null };
  viewerRadar: Record<string, number | { totalBpi: number }>;
  viewerTotalBpi: number;
  currentSort?: string;
  onClick: () => void;
}) {
  const { t } = useTranslation();
  const isTotal = currentSort === "totalBpi";
  const key = currentSort.toUpperCase();
  const value = isTotal ? user.totalBpi : (user.radar[key] ?? -15);
  const viewer = viewerRadar[key];
  const comparison = isTotal ? viewerTotalBpi : ((typeof viewer === "object" && viewer !== null ? viewer.totalBpi : viewer) ?? -15);
  return (
    <RivalCard
      player={{
        name: user.userName, profileImage: user.profileImage, iidxId: user.iidxId,
        arenaClass: user.arenaClass, totalBpi: user.totalBpi,
        updatedText: t("common.lastUpdated") + (user.updatedAt ? dayjs(user.updatedAt).fromNow() : "-"),
        roleInfo: user.role, roleBadge: user.role ? <RoleBadge {...user.role} /> : undefined,
      }}
      comparison={{ radar: user.radar, viewerRadar, metric: { label: isTotal ? "TOTAL BPI" : `${key} BPI`, value, difference: value - comparison }, comment: user.profileText ?? "" }}
      onOpen={onClick}
    />
  );
}

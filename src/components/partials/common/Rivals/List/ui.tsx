import RivalCard from "@/components/ui/complex/card/rival-card";
import RoleBadge from "@/components/partials/common/Badge/UserRole";
import type { RivalSummaryResult } from "@/types/social/rival";
import dayjs from "@/lib/dayjs";
import { useTranslation } from "@/hooks/common/useTranslation";

export default function RivalSummaryCard({ rival, onClick }: { rival: RivalSummaryResult; onClick: () => void }) {
  const { t } = useTranslation();
  return (
    <RivalCard
      player={{
        name: rival.userName, profileImage: rival.profileImage, iidxId: rival.iidxId,
        arenaClass: rival.arenaClass, totalBpi: rival.totalBpi ?? -15,
        updatedText: rival.lastUpdated ? t("common.lastUpdated") + dayjs(rival.lastUpdated).fromNow() : undefined,
        roleInfo: rival.role, roleBadge: rival.role ? <RoleBadge {...rival.role} /> : undefined,
      }}
      comparison={{ radar: rival.radar, viewerRadar: rival.viewerRadar, results: rival.stats }}
      onOpen={onClick}
    />
  );
}

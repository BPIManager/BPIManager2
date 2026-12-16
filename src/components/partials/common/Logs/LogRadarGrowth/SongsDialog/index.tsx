import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import { useBatchRadarGrowthSongs } from "@/hooks/batches/useBatchRadarGrowthSongs";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { RadarCategory } from "@/types/stats/radar";
import { SongsTable } from "./ui";

interface RadarGrowthSongsDialogProps {
  category: RadarCategory | null;
  userId?: string;
  version?: string;
  periodKey?: string;
  type: "batch" | "day" | "week" | "month";
  groupedBy: string;
  onClose: () => void;
}

const RadarGrowthSongsDialog = ({
  category,
  userId,
  version,
  periodKey,
  type,
  groupedBy,
  onClose,
}: RadarGrowthSongsDialogProps) => {
  const { tFormat } = useTranslation();
  const { data, isLoading, isError } = useBatchRadarGrowthSongs(
    userId,
    version,
    periodKey,
    type,
    groupedBy,
    category,
  );

  return (
    <ResponsiveSheet
      open={category !== null}
      onOpenChange={(open) => !open && onClose()}
      size="xl"
      title={
        category
          ? tFormat("logs.detail.radarGrowth.songs.title", { category })
          : ""
      }
    >
      {isError ? (
        <FetchErrorState error={isError} />
      ) : (
        <SongsTable songs={data?.songs ?? []} isLoading={isLoading} />
      )}
    </ResponsiveSheet>
  );
};

export default RadarGrowthSongsDialog;

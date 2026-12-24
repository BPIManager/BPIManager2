import { useBatchRadarGrowth } from "@/hooks/batches/useBatchRadarGrowth";
import RadarSkeleton from "@/components/partials/common/DashBoard/Radar/skeleton";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import type { RadarCategory } from "@/types/stats/radar";
import LogRadarGrowthCard from "./ui";

interface LogRadarGrowthProps {
  userId?: string;
  version?: string;
  /** バッチ ID（type=batch）または日付 */
  periodKey?: string;
  type: "batch" | "day" | "week" | "month";
  groupedBy: string;
  /** カテゴリの行を押したとき。そのカテゴリの更新楽曲の一覧を開く */
  onOpenCategoryList: (category: RadarCategory) => void;
}

const LogRadarGrowth = ({
  userId,
  version,
  periodKey,
  type,
  groupedBy,
  onOpenCategoryList,
}: LogRadarGrowthProps) => {
  const { data, isLoading, isError } = useBatchRadarGrowth(
    userId,
    version,
    periodKey,
    type,
    groupedBy,
  );

  if (isLoading) return <RadarSkeleton />;
  if (isError) {
    return (
      <DashCard>
        <FetchErrorState error={isError} />
      </DashCard>
    );
  }
  if (!data) return null;

  return <LogRadarGrowthCard data={data} onOpenList={onOpenCategoryList} />;
};

export default LogRadarGrowth;

import { useRef } from "react";
import type { WidgetId } from "@/types/dashboard/layout";
import { FilterHold } from "@/contexts/stats/FilterContext";
import { useNearView } from "@/hooks/common/useNearView";
import RiseIn from "@/components/ui/complex/media/rise-in/rise-in";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import ActivitySection from "@/components/partials/common/DashBoard/ActivityCalendar";
import { RankDistributionSection } from "@/components/partials/common/DashBoard/DJRankDistribution";
import { BpiDistributionSection } from "@/components/partials/common/DashBoard/BPIDistribution";
import VersionCountDistributionSection from "@/components/partials/common/DashBoard/VersionCountDistribution";
import BpmBpiDistributionSection from "@/components/partials/common/DashBoard/BpmBpiDistribution";
import RankingTabsCard from "@/components/partials/common/DashBoard/RecommendedCard";
import RadarSection from "@/components/partials/common/DashBoard/Radar/RadarSection";
import RivalWinLossSummary from "@/components/partials/common/DashBoard/Rivals";
import BpiHistorySection from "@/components/partials/common/DashBoard/TotalBPIHistory";
import BpiBoxStatsSection from "@/components/partials/common/DashBoard/BpiBoxStats";
import IidxTowerSection from "@/components/partials/common/DashBoard/IidxTowerCard";
import OfficialArenaHistorySection from "@/components/partials/common/DashBoard/OfficialArenaHistoryCard";
import OptimizerProgressSection from "@/components/partials/common/DashBoard/OptimizerProgress";

interface WidgetProps {
  id: WidgetId;
  userId: string;
}

const Content = ({ id, userId }: WidgetProps) => {
  switch (id) {
    case "activity":
      return <ActivitySection userId={userId} />;
    case "rankDistribution":
      return <RankDistributionSection myUserId={userId} showListAction />;
    case "bpiDistribution":
      return <BpiDistributionSection myUserId={userId} showListAction />;
    case "versionCountDistribution":
      return (
        <VersionCountDistributionSection myUserId={userId} showCompareAction />
      );
    case "bpmBpiDistribution":
      return <BpmBpiDistributionSection myUserId={userId} showListAction />;
    case "bpiHistory":
      return <BpiHistorySection myUserId={userId} />;
    case "bpiBoxStats":
      return <BpiBoxStatsSection userId={userId} />;
    case "rivalWinLoss":
      return <RivalWinLossSummary userId={userId} />;
    case "radar":
      return <RadarSection userId={userId} showListAction />;
    case "iidxTower":
      return <IidxTowerSection userId={userId} />;
    case "rankingTabs":
      return <RankingTabsCard userId={userId} />;
    case "officialArenaHistory":
      return <OfficialArenaHistorySection userId={userId} showActivePlayers />;
    case "optimizerProgress":
      return <OptimizerProgressSection userId={userId} />;
    default:
      return null;
  }
};

/** ダッシュボードのカード 1 枚。画面に近づくまで中身を作らず、離れている間は絞り込みを変えても取り直さない */
const DashboardWidget = ({
  index,
  className,
  ...props
}: WidgetProps & {
  /** 並びの何番目か */
  index: number;
  /** 並べ方（Box asChild が渡す） */
  className?: string;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const { isNear, wasNear } = useNearView(ref);

  return (
    <RiseIn ref={ref} index={index} className={className}>
      {wasNear ? (
        <FilterHold hold={!isNear}>
          <Content {...props} />
        </FilterHold>
      ) : (
        <DashCard pulse>
          <Box h={72} />
        </DashCard>
      )}
    </RiseIn>
  );
};

export default DashboardWidget;

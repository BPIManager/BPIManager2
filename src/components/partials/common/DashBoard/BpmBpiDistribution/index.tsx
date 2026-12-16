import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import RivalLegend from "@/components/ui/complex/user/rival-legend/rival-legend";
import { useStatsFilter } from "@/contexts/stats/FilterContext";
import { useBpmBpiDistribution } from "@/hooks/stats/useBpmBpiDistribution";
import BpmBpiSkeleton from "./skeleton";
import BpmBpiChart from "./ui";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import { getVersionNameFromNumber } from "@/constants/iidx/versionTitles";
import { useTranslation } from "@/hooks/common/useTranslation";
import { useRouter } from "next/router";
import {
  bpmBandListQuery,
  scoreListTarget,
  type ScoreListLink,
} from "@/utils/dashboard/scoreListLink";
import Box from "@/components/ui/complex/layout/box/box";

interface BpmBpiDistributionSectionProps {
  myUserId?: string;
  rivalUserId?: string;
  myName?: string;
  rivalName?: string;
  /** 自分のダッシュボードのみ true。帯のツールチップに「対象曲一覧を表示」を出す */
  showListAction?: boolean;
  /** 一覧の遷移先。未指定は自分の一覧 */
  listLink?: ScoreListLink;
}

const BpmBpiDistributionSection = ({
  myUserId,
  rivalUserId,
  myName,
  rivalName,
  showListAction = false,
  listLink,
}: BpmBpiDistributionSectionProps) => {
  const router = useRouter();
  const { levels, diffs, version, compareVersion } = useStatsFilter();
  const { t } = useTranslation();
  const effectiveMyName = myName ?? t("dashboard.me");

  const isCompareMode = !rivalUserId && !!compareVersion;
  const effectiveRivalUserId =
    rivalUserId ?? (isCompareMode ? myUserId : undefined);
  const effectiveRivalVersion = rivalUserId ? version : compareVersion;
  const effectiveRivalName = rivalUserId
    ? (rivalName ?? t("dashboard.rival"))
    : getVersionNameFromNumber(compareVersion);

  const {
    distribution: myDist,
    isLoading: myLoading,
    isError: myError,
  } = useBpmBpiDistribution(myUserId, levels, diffs, version);
  const { distribution: rivalDist, isLoading: rivalLoading } =
    useBpmBpiDistribution(
      effectiveRivalUserId,
      levels,
      diffs,
      effectiveRivalVersion,
    );

  const isLoading = myLoading || (!!effectiveRivalUserId && rivalLoading);

  if (isLoading) return <BpmBpiSkeleton />;
  if (myError) {
    return (
      <DashCard>
        <FetchErrorState error={myError} />
      </DashCard>
    );
  }
  if (!myDist || myDist.length === 0) return null;

  return (
    <DashCard gap={4}>
      <Box asChild>
        <CardHeader
          title={t("dashboard.bpmBpi.title")}
          actions={
            effectiveRivalUserId && (
              <RivalLegend
                myName={effectiveMyName}
                rivalName={effectiveRivalName}
              />
            )
          }
        />
      </Box>
      <BpmBpiChart
        myData={myDist}
        rivalData={effectiveRivalUserId ? rivalDist : undefined}
        showListLabel={t("dashboard.distribution.showList")}
        onShowList={
          showListAction
            ? (label) =>
                router.push(
                  scoreListTarget(listLink, version, {
                    ...bpmBandListQuery(label),
                    levels: levels.join(","),
                    difficulties: diffs.join(","),
                    page: "1",
                  }),
                )
            : undefined
        }
      />
    </DashCard>
  );
};

export default BpmBpiDistributionSection;

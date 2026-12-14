import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import { useStatsFilter } from "@/contexts/stats/FilterContext";
import { useBpmBpiDistribution } from "@/hooks/stats/useBpmBpiDistribution";
import BpmBpiSkeleton from "./skeleton";
import BpmBpiChart from "./ui";
import FetchErrorState from "@/components/partials/common/ErrorStates/FetchErrorState";
import { getVersionNameFromNumber } from "@/constants/iidx/versionTitles";
import { useTranslation } from "@/hooks/common/useTranslation";
import { useRouter } from "next/router";
import {
  bpmBandListQuery,
  scoreListTarget,
  type ScoreListLink,
} from "@/utils/dashboard/scoreListLink";
import Text from "@/components/ui/complex/typography/text";
import { Inline } from "@/components/ui/complex/layout/layout";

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
      <DashboardCard>
        <FetchErrorState error={myError} />
      </DashboardCard>
    );
  }
  if (!myDist || myDist.length === 0) return null;

  return (
    <DashboardCard>
      <Inline gap="none" align="center" justify="between" marginBottom="xl">
        <Text as="h3" variant="section-eyebrow">
          {t("dashboard.bpmBpi.title")}
        </Text>
        {effectiveRivalUserId && (
          <Inline gap="lg" align="center" marginBottom="xs">
            <Inline gap="xs" align="center">
              <div className="h-2 w-2 rounded-full bg-bpim-primary" />
              <Text variant="inherit" size="xs" color="primary">
                {effectiveMyName}
              </Text>
            </Inline>
            <Inline gap="xs" align="center">
              <div className="h-2 w-2 rounded-full bg-bpim-warning opacity-60" />
              <Text variant="inherit" size="xs" color="warning">
                {effectiveRivalName}
              </Text>
            </Inline>
          </Inline>
        )}
      </Inline>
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
    </DashboardCard>
  );
};

export default BpmBpiDistributionSection;

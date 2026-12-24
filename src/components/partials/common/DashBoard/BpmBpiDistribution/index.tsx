import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import CardLead from "@/components/ui/complex/layout/card-lead/card-lead";
import Flex from "@/components/ui/complex/layout/box/flex";
import RivalLegend from "@/components/ui/complex/user/rival-legend/rival-legend";
import { SOFLAN_BAND_LABEL } from "@/constants/iidx/bpmBands";
import { useStatsFilter } from "@/contexts/stats/FilterContext";
import { useBpmBpiDistribution } from "@/hooks/stats/useBpmBpiDistribution";
import BpmBpiSkeleton from "./skeleton";
import BpmBpiChart from "./ui";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import { getVersionNameFromNumber } from "@/constants/iidx/versionTitles";
import { useTranslation } from "@/hooks/common/useTranslation";
import ScoreListSheet from "@/components/partials/common/DashBoard/ScoreListSheet";
import { useScoreListSheet } from "@/hooks/dashboard/useScoreListSheet";
import {
  bpmBandListQuery,
  type ScoreListLink,
} from "@/utils/dashboard/scoreListLink";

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
  const { openList, sheetProps } = useScoreListSheet();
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

  const played = [...myDist].sort((a, b) => b.totalBpi - a.totalBpi);
  const best = played[0];
  const worst = played[played.length - 1];

  return (
    <DashCard hue="bpi" gap={3}>
      <CardLead
        title={t("dashboard.bpmBpi.title")}
        figure={{
          value: best.totalBpi.toFixed(1),
          label: `BPM ${best.label}`,
          sub: t("dashboard.figure.highest"),
          aside:
            played.length > 1
              ? [
                  {
                    label: `${t("dashboard.figure.lowest")} ${worst.label}`,
                    value: worst.totalBpi.toFixed(1),
                  },
                ]
              : undefined,
        }}
      />
      {effectiveRivalUserId && (
        <Flex justify="end">
          <RivalLegend
            myName={effectiveMyName}
            rivalName={effectiveRivalName}
          />
        </Flex>
      )}
      <BpmBpiChart
        myData={myDist}
        rivalData={effectiveRivalUserId ? rivalDist : undefined}
        showListLabel={t("dashboard.distribution.showList")}
        onShowList={
          showListAction
            ? (label) =>
                openList(
                  label === SOFLAN_BAND_LABEL ? label : `BPM ${label}`,
                  bpmBandListQuery(label),
                )
            : undefined
        }
      />
      <ScoreListSheet
        {...sheetProps}
        userId={myUserId}
        rivalUserId={rivalUserId}
        rivalName={rivalName}
        listLink={listLink}
      />
    </DashCard>
  );
};

export default BpmBpiDistributionSection;

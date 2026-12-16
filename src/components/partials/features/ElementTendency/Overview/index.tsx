import { useRouter } from "next/router";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import { NoDataAlert } from "@/components/partials/common/DashBoard/NoData";
import { useElementTendency } from "@/hooks/stats/useElementTendency";
import { tendencyHref } from "@/utils/stats/elementTendency";
import EbpiGuide from "../EbpiGuide";
import TendencyOverviewSkeleton from "./skeleton";
import TendencyOverviewView, { VersionSelect } from "./ui";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

/** 譜面傾向別実力分析。要素ごとの総合 BPI・順位・得意苦手を一覧にする */
function TendencyOverview({
  userId,
  version,
}: {
  userId: string;
  version: string;
}) {
  const router = useRouter();
  const { data, isLoading, isError } = useElementTendency(userId, version);

  return (
    <Flex container="tendency" direction="col" gap={4}>
      <DashCard padding="md">
        <Flex align="end" gap={2}>
          <VersionSelect
            version={version}
            onChange={(v) => router.push(tendencyHref(userId, v))}
          />
          <EbpiGuide />
        </Flex>
      </DashCard>
      {isError ? (
        <Box asChild minH={64}>
          <FetchErrorState error={isError} />
        </Box>
      ) : isLoading || !data ? (
        <TendencyOverviewSkeleton />
      ) : data.elements.every((e) => e.playedCount === 0) ? (
        <NoDataAlert />
      ) : (
        <TendencyOverviewView data={data} userId={userId} />
      )}
    </Flex>
  );
}

export default TendencyOverview;

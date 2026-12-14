import { useRouter } from "next/router";
import FetchErrorState from "@/components/partials/common/ErrorStates/FetchErrorState";
import NoDataAlert from "@/components/partials/common/DashBoard/NoData";
import { useElementTendency } from "@/hooks/stats/useElementTendency";
import { tendencyHref } from "@/utils/stats/elementTendency";
import EbpiGuide from "../EbpiGuide";
import TendencyOverviewSkeleton from "./skeleton";
import TendencyOverviewView, { VersionSelect } from "./ui";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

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
    <Stack containerName="tendency" gap="xl">
      <Inline gap="md" align="end">
        <VersionSelect
          version={version}
          onChange={(v) => router.push(tendencyHref(userId, v))}
        />
        <EbpiGuide />
      </Inline>
      {isError ? (
        <FetchErrorState error={isError} className="min-h-64" />
      ) : isLoading || !data ? (
        <TendencyOverviewSkeleton />
      ) : data.elements.every((e) => e.playedCount === 0) ? (
        <NoDataAlert />
      ) : (
        <TendencyOverviewView data={data} userId={userId} />
      )}
    </Stack>
  );
}

export default TendencyOverview;

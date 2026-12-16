import { useRouter } from "next/router";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import { NoDataAlert } from "@/components/partials/common/DashBoard/NoData";
import { useElementTendency } from "@/hooks/stats/useElementTendency";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { TendencyCompareTarget } from "@/types/stats/elementTendency";
import {
  tendencyHref,
  type TendencyHrefOf,
} from "@/utils/stats/elementTendency";
import EbpiGuide from "../EbpiGuide";
import TendencyOverviewSkeleton from "./skeleton";
import TendencyOverviewView, { VersionSelect } from "./ui";
import { CompareLegend } from "./compare";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

/**
 * 譜面傾向別実力分析。要素ごとの総合 BPI・順位・得意苦手を一覧にする
 * @param rival 渡すと、その人の傾向を並べて比べる
 * @param hrefOf バージョンの切り替えと、各傾向の行き先
 */
function TendencyOverview({
  userId,
  version,
  rival,
  hrefOf = (v, element) => tendencyHref(userId, v, element),
}: {
  userId: string;
  version: string;
  rival?: TendencyCompareTarget;
  hrefOf?: TendencyHrefOf;
}) {
  const router = useRouter();
  const { t } = useTranslation();
  const mine = useElementTendency(userId, version);
  const theirs = useElementTendency(rival?.userId, version);
  const data = mine.data;
  const rivalData = rival ? theirs.data : undefined;
  const isError = mine.isError || (rival && theirs.isError);
  const rivalName = rival?.name ?? "RIVAL";
  const isLoading = !data || (rival && !rivalData);

  return (
    <Flex container="tendency" direction="col" gap={4}>
      <DashCard padding="md">
        <Flex align="end" gap={4} wrap="wrap">
          <Flex align="end" gap={2}>
            <VersionSelect
              version={version}
              onChange={(v) => router.push(hrefOf(v))}
            />
            <EbpiGuide />
          </Flex>
          {rival && (
            <Flex h={9} align="center">
              <CompareLegend
                myName={t("page.rival.me")}
                rivalName={rivalName}
              />
            </Flex>
          )}
        </Flex>
      </DashCard>
      {isError ? (
        <Box asChild minH={64}>
          <FetchErrorState error={isError} />
        </Box>
      ) : isLoading ? (
        <TendencyOverviewSkeleton />
      ) : data.elements.every((e) => e.playedCount === 0) ? (
        <NoDataAlert />
      ) : (
        <TendencyOverviewView
          data={data}
          hrefOf={hrefOf}
          rival={rivalData && { data: rivalData, name: rivalName }}
        />
      )}
    </Flex>
  );
}

export default TendencyOverview;

import { useRouter } from "next/router";
import { useUser } from "@/contexts/users/UserContext";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import { useProfile } from "@/hooks/users/useProfile";
import { LoginRequiredCard } from "@/components/partials/common/Auth/LoginRequired/ui";
import RivalProfileLayout from "@/components/partials/features/Rivals/Layout/layout";
import RivalSongsTable from "@/components/partials/common/Rivals/Table";
import { Meta } from "@/components/partials/common/PageChrome/Head";
import { DashBoardFilter } from "@/components/partials/common/DashBoard/Filter";
import RadarSection from "@/components/partials/common/DashBoard/Radar/RadarSection";
import { RankDistributionSection } from "@/components/partials/common/DashBoard/DJRankDistribution";
import { BpiDistributionSection } from "@/components/partials/common/DashBoard/BPIDistribution";
import VersionCountDistributionSection from "@/components/partials/common/DashBoard/VersionCountDistribution";
import BpmBpiDistributionSection from "@/components/partials/common/DashBoard/BpmBpiDistribution";
import BpiHistorySection from "@/components/partials/common/DashBoard/TotalBPIHistory";
import IidxTowerComparisonSection from "@/components/partials/common/DashBoard/IidxTowerCard/comparison";
import { TabsContent } from "@/components/ui/tabs";
import { useRivalComparison } from "@/hooks/social/useRivalComparison";
import { WinLossStats } from "@/components/partials/common/WinLossStats";
import { WinLossStatsSkeleton } from "@/components/partials/common/WinLossStats/skeleton";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { ScoreListLink } from "@/utils/dashboard/scoreListLink";
import { Stack, Grid } from "@/components/ui/complex/layout/layout";

function RivalOverviewTab({
  myUserId,
  myName,
  rivalUserId,
  rivalName,
}: {
  myUserId: string;
  myName?: string;
  rivalUserId: string;
  rivalName?: string;
}) {
  const { data, isLoading } = useRivalComparison(rivalUserId);
  const { t } = useTranslation();
  const winLoss = data?.compare?.winLoss;
  const rivalScoreListLink: ScoreListLink = {
    pathname: (v) => `/rivals/${rivalUserId}/scores/${v}`,
    rivalEither: true,
  };

  return (
    <Stack gap="3xl">
      <DashBoardFilter />

      {isLoading ? (
        <div className="rounded-2xl border border-bpim-border bg-bpim-bg/40 p-4 shadow-xl backdrop-blur-md">
          <WinLossStatsSkeleton />
        </div>
      ) : winLoss && winLoss.length > 0 ? (
        <div className="rounded-2xl border border-bpim-border bg-bpim-bg/40 p-4 shadow-xl backdrop-blur-md">
          <WinLossStats
            winLossData={winLoss}
            viewerId={myUserId}
            rivalId={rivalUserId}
            myName={myName}
            rivalName={rivalName}
          />
        </div>
      ) : null}

      <Grid gap="xl" columns={1} mdColumns={2}>
        <RankDistributionSection
          myUserId={myUserId}
          rivalUserId={rivalUserId}
          myName={t("page.rival.me")}
          rivalName={rivalName}

          showListAction
          listLink={rivalScoreListLink}
        />
        <BpiDistributionSection
          myUserId={myUserId}
          rivalUserId={rivalUserId}
          myName={t("page.rival.me")}
          rivalName={rivalName}

          showListAction
          listLink={rivalScoreListLink}
        />
      </Grid>
      <Grid gap="xl" columns={1} mdColumns={2}>
        <VersionCountDistributionSection
          myUserId={myUserId}
          rivalUserId={rivalUserId}
          myName={t("page.rival.me")}
          rivalName={rivalName}
        />
        <BpmBpiDistributionSection
          myUserId={myUserId}
          rivalUserId={rivalUserId}
          myName={t("page.rival.me")}
          rivalName={rivalName}

          showListAction
          listLink={rivalScoreListLink}
        />
      </Grid>

      <BpiHistorySection
        myUserId={myUserId}
        rivalUserId={rivalUserId}
        myName={t("page.rival.me")}
        rivalName={rivalName}
      />

      <IidxTowerComparisonSection
        rivalUserId={rivalUserId}
        myName={t("page.rival.me")}
        rivalName={rivalName}
      />

      <RadarSection
        userId={myUserId}
        rivalUserId={rivalUserId}
        rivalName={rivalName}
        showListAction
        listLink={rivalScoreListLink}
      />
    </Stack>
  );
}

export default function RivalsUserPage({
  defaultView = "overview",
}: {
  defaultView: "overview" | "scores";
}) {
  const router = useRouter();
  const rivalUserId = router.query.userId as string;
  const version = (router.query.version as string) || latestVersion;
  const { user } = useUser();

  const { profile: rivalProfile } = useProfile(rivalUserId);
  const rivalName = rivalProfile?.userName;
  const { t } = useTranslation();

  if (!rivalUserId) return null;

  if (!user) {
    return (
      <RivalProfileLayout rivalUserId={rivalUserId} currentTab={defaultView}>
        <TabsContent value="overview" className="mt-0 outline-none">
          <LoginRequiredCard />
        </TabsContent>
        <TabsContent value="scores" className="mt-0 outline-none">
          <LoginRequiredCard />
        </TabsContent>
      </RivalProfileLayout>
    );
  }

  const myUserId = user.userId;
  const myName = user.userName;

  return (
    <RivalProfileLayout rivalUserId={rivalUserId} currentTab={defaultView}>
      <Meta
        title={
          rivalName
            ? `${rivalName} ${t("page.rival.titleSuffix")}`
            : t("page.rival.titleFallback")
        }
        noIndex
      />

      <TabsContent value="overview" className="mt-0 outline-none">
        <RivalOverviewTab
          myUserId={myUserId}
          myName={myName}
          rivalUserId={rivalUserId}
          rivalName={rivalName}
        />
      </TabsContent>

      <TabsContent value="scores" className="mt-0 outline-none">
        <div className="rounded-2xl border border-bpim-border bg-bpim-bg/40 p-1 shadow-xl backdrop-blur-md overflow-hidden">
          <RivalSongsTable
            myUserId={myUserId}
            rivalUserId={rivalUserId}
            version={version}
            rivalName={rivalName}
          />
        </div>
      </TabsContent>
    </RivalProfileLayout>
  );
}

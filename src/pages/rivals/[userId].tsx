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
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";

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
    <Flex direction="col" gap={6}>
      <DashBoardFilter />

      {isLoading ? (
        <Box asChild p={4}>
          <DashCard>
            <WinLossStatsSkeleton />
          </DashCard>
        </Box>
      ) : winLoss && winLoss.length > 0 ? (
        <Box asChild p={4}>
          <DashCard>
            <WinLossStats
              winLossData={winLoss}
              viewerId={myUserId}
              rivalId={rivalUserId}
              myName={myName}
              rivalName={rivalName}
            />
          </DashCard>
        </Box>
      ) : null}

      <Grid cols={{ base: 1, md: 2 }} gap={4}>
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
      <Grid cols={{ base: 1, md: 2 }} gap={4}>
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
    </Flex>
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
        <Box asChild mt={0} outline="none">
          <TabsContent value="overview">
            <LoginRequiredCard />
          </TabsContent>
        </Box>
        <Box asChild mt={0} outline="none">
          <TabsContent value="scores">
            <LoginRequiredCard />
          </TabsContent>
        </Box>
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

      <Box asChild mt={0} outline="none">
        <TabsContent value="overview">
          <RivalOverviewTab
            myUserId={myUserId}
            myName={myName}
            rivalUserId={rivalUserId}
            rivalName={rivalName}
          />
        </TabsContent>
      </Box>

      <Box asChild mt={0} outline="none">
        <TabsContent value="scores">
          <Box asChild p={1} overflow="hidden">
            <DashCard>
              <RivalSongsTable
                myUserId={myUserId}
                rivalUserId={rivalUserId}
                version={version}
                rivalName={rivalName}
              />
            </DashCard>
          </Box>
        </TabsContent>
      </Box>
    </RivalProfileLayout>
  );
}

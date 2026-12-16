import { useRouter } from "next/router";
import { GetServerSideProps } from "next";
import { DashBoardFilter } from "@/components/partials/common/DashBoard/Filter";
import ActivitySection from "@/components/partials/common/DashBoard/ActivityCalendar";
import { RankDistributionSection } from "@/components/partials/common/DashBoard/DJRankDistribution";
import { BpiDistributionSection } from "@/components/partials/common/DashBoard/BPIDistribution";
import VersionCountDistributionSection from "@/components/partials/common/DashBoard/VersionCountDistribution";
import BpmBpiDistributionSection from "@/components/partials/common/DashBoard/BpmBpiDistribution";
import SongsTable from "@/components/partials/common/Table";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import LogsList from "@/components/partials/common/Logs/LogsList";
import UserProfileLayout from "@/components/partials/common/Profile/Layout/layout";
import ProfileMeta from "@/components/partials/common/Profile/Meta";
import { getVersionNameFromNumber } from "@/constants/iidx/versionTitles";
import RadarSection from "@/components/partials/common/DashBoard/Radar/RadarSection";
import BpiHistorySection from "@/components/partials/common/DashBoard/TotalBPIHistory";
import IidxTowerSection from "@/components/partials/common/DashBoard/IidxTowerCard";
import OfficialArenaHistorySection from "@/components/partials/common/DashBoard/OfficialArenaHistoryCard";
import LogFilterSection from "@/components/partials/common/Logs/VersionSelector/ui";
import { TabsContent } from "@/components/ui/tabs";
import { useState } from "react";
import type { ScoreListLink } from "@/utils/dashboard/scoreListLink";
import BpiBoxStatsSection from "@/components/partials/common/DashBoard/BpiBoxStats";
import ProfileOverviewSections from "@/components/partials/common/Profile/Overview";
import ProfileTrophiesSection from "@/components/partials/common/Profile/Trophies";
import GallerySummary from "@/components/partials/common/Profile/GallerySummary";
import { useTranslation } from "@/hooks/common/useTranslation";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";

export const getServerSideProps: GetServerSideProps = async () => {
  return { props: {} };
};

interface UserPageProps {
  defaultView?: "overview" | "songs" | "logs";
}

export default function UserPage({ defaultView = "overview" }: UserPageProps) {
  const router = useRouter();
  const userId = router.query.userId as string;
  const version = (router.query.version as string) || latestVersion;
  const groupedBy = (router.query.groupedBy as string) || "lastPlayed";
  const granularity = (router.query.granularity as string) || "day";
  const [_nodata, setNodata] = useState<boolean>(false);
  const { t } = useTranslation();

  if (!userId) return null;

  const userScoreListLink: ScoreListLink = {
    pathname: (v) => `/users/${userId}/scores/${v}`,
  };

  return (
    <UserProfileLayout userId={userId} currentTab={defaultView}>
      <ProfileMeta
        title={
          defaultView === "overview"
            ? t("page.profile.overview")
            : t("page.profile.scoreList")
        }
        description={
          defaultView === "overview"
            ? `${t("profile.desc.overviewPre")}${getVersionNameFromNumber(version)}${t("profile.desc.overviewPost")}`
            : `${t("profile.desc.scoresPre")}${getVersionNameFromNumber(version)}${t("profile.desc.scoresPost")}`
        }
      />

      <TabsContent value="overview">
        {defaultView === "overview" && (
          <Flex direction="col" gap={6}>
            <DashBoardFilter />

            <ProfileOverviewSections
              sections={{
                trophies: <ProfileTrophiesSection />,
                gallery: <GallerySummary userId={userId} />,
                activity: (
                  <ActivitySection setNodata={setNodata} userId={userId} />
                ),
                distribution: (
                  <Grid cols={{ base: 1, md: 2 }} gap={4}>
                    <RankDistributionSection
                      myUserId={userId}
                      showListAction
                      listLink={userScoreListLink}
                    />
                    <BpiDistributionSection
                      myUserId={userId}
                      showListAction
                      listLink={userScoreListLink}
                    />
                  </Grid>
                ),
                versionBpm: (
                  <Grid cols={{ base: 1, md: 2 }} gap={4}>
                    <VersionCountDistributionSection myUserId={userId} />
                    <BpmBpiDistributionSection
                      myUserId={userId}
                      showListAction
                      listLink={userScoreListLink}
                    />
                  </Grid>
                ),
                bpiHistory: <BpiHistorySection myUserId={userId} />,
                bpiBox: <BpiBoxStatsSection userId={userId} />,
                tower: (
                  <IidxTowerSection
                    userId={userId}
                    showImportAlert={false}
                    defaultPeriod={0}
                  />
                ),
                radar: (
                  <RadarSection
                    userId={userId}
                    showListAction
                    listLink={userScoreListLink}
                  />
                ),
                arenaHistory: <OfficialArenaHistorySection userId={userId} />,
              }}
            />
          </Flex>
        )}
      </TabsContent>

      <TabsContent value="songs">
        {defaultView === "songs" && (
          <Box asChild overflow="hidden">
            <DashCard padding="sm">
              <SongsTable userId={userId} version={version} />
            </DashCard>
          </Box>
        )}
      </TabsContent>

      <TabsContent value="logs">
        {defaultView === "logs" && (
          <Flex direction="col" gap={4}>
            <LogFilterSection
              version={version}
              groupedBy={groupedBy}
              granularity={granularity}
            />
            <DashCard padding="lg">
              <LogsList
                userId={userId}
                version={version}
                groupedBy={groupedBy}
                granularity={granularity}
              />
            </DashCard>
          </Flex>
        )}
      </TabsContent>
    </UserProfileLayout>
  );
}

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
import ProfileMeta, {
  ProfileHead,
  type ProfileHeadInfo,
} from "@/components/partials/common/Profile/Meta";
import { Meta } from "@/components/partials/common/PageChrome/Head";
import { usersRepo } from "@/lib/db/domains/users";
import { getVersionNameFromNumber } from "@/constants/iidx/versionTitles";
import RadarSection from "@/components/partials/common/DashBoard/Radar/RadarSection";
import BpiHistorySection from "@/components/partials/common/DashBoard/TotalBPIHistory";
import IidxTowerSection from "@/components/partials/common/DashBoard/IidxTowerCard";
import OfficialArenaHistorySection from "@/components/partials/common/DashBoard/OfficialArenaHistoryCard";
import LogFilterSection from "@/components/partials/common/Logs/VersionSelector/ui";
import { TabsContent } from "@/components/ui/tabs";
import type { ScoreListLink } from "@/utils/dashboard/scoreListLink";
import BpiBoxStatsSection from "@/components/partials/common/DashBoard/BpiBoxStats";
import ProfileOverviewSections from "@/components/partials/common/Profile/Overview";
import ProfileTrophiesSection from "@/components/partials/common/Profile/Trophies";
import GallerySummary from "@/components/partials/common/Profile/GallerySummary";
import { useTranslation } from "@/hooks/common/useTranslation";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";

/** hidden は、非公開か存在しないユーザー。名前を出さず、検索にも載せない */
type UserHead = ProfileHeadInfo | "hidden" | null;

export const getServerSideProps: GetServerSideProps<{
  head: UserHead;
}> = async ({ params }) => {
  try {
    const user = await usersRepo.getHeadInfo(String(params?.userId));
    if (!user?.isPublic) return { props: { head: "hidden" } };
    const { userName, iidxId, profileText, profileImage } = user;
    return {
      props: { head: { userName, iidxId, profileText, profileImage } },
    };
  } catch (error) {
    console.error("User head fetch error:", error);
    return { props: { head: null } };
  }
};

interface UserPageProps {
  head?: UserHead;
  defaultView?: "overview" | "songs" | "logs";
}

export default function UserPage({
  head = null,
  defaultView = "overview",
}: UserPageProps) {
  const router = useRouter();
  const userId = router.query.userId as string;
  const version = (router.query.version as string) || latestVersion;
  const groupedBy = (router.query.groupedBy as string) || "lastPlayed";
  const granularity = (router.query.granularity as string) || "day";
  const { t } = useTranslation();

  if (!userId) return null;

  const userScoreListLink: ScoreListLink = {
    pathname: (v) => `/users/${userId}/scores/${v}`,
  };

  const meta =
    defaultView === "overview"
      ? {
          title: t("page.profile.overview"),
          description: `${t("profile.desc.overviewPre")}${getVersionNameFromNumber(version)}${t("profile.desc.overviewPost")}`,
        }
      : {
          title: t("page.profile.scoreList"),
          description: `${t("profile.desc.scoresPre")}${getVersionNameFromNumber(version)}${t("profile.desc.scoresPost")}`,
        };
  const isHeadReady = head !== null && head !== "hidden";

  return (
    <>
      {head === "hidden" && <Meta title={meta.title} noIndex />}
      {isHeadReady && <ProfileHead profile={head} {...meta} />}
      <UserProfileLayout userId={userId} currentTab={defaultView}>
        {!isHeadReady && <ProfileMeta {...meta} noIndex={head === "hidden"} />}

        <TabsContent value="overview">
          {defaultView === "overview" && (
            <Flex direction="col" gap={6}>
              <DashBoardFilter />

              <ProfileOverviewSections
                sections={{
                  trophies: <ProfileTrophiesSection />,
                  gallery: <GallerySummary userId={userId} />,
                  activity: <ActivitySection userId={userId} />,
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
            <SongsTable userId={userId} version={version} />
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
    </>
  );
}

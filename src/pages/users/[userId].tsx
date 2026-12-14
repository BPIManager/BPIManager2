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
import { useTranslation } from "@/hooks/common/useTranslation";
import { Stack, Grid } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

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

      <TabsContent
        value="overview"
        className="mt-0 border-none p-0 outline-none"
      >
        {defaultView === "overview" && (
          <Stack gap="3xl">
            <DashBoardFilter />

            <ActivitySection setNodata={setNodata} userId={userId} />

            <Grid gap="xl" columns={1} mdColumns={2}>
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
            <Grid gap="xl" columns={1} mdColumns={2}>
              <VersionCountDistributionSection myUserId={userId} />
              <BpmBpiDistributionSection
                myUserId={userId}
                showListAction
                listLink={userScoreListLink}
              />
            </Grid>

            <BpiHistorySection myUserId={userId} />
            <BpiBoxStatsSection userId={userId} />
            <IidxTowerSection
              userId={userId}
              showImportAlert={false}
              defaultPeriod={0}
            />
            <RadarSection
              userId={userId}
              showListAction
              listLink={userScoreListLink}
            />
            <OfficialArenaHistorySection userId={userId} />
          </Stack>
        )}
      </TabsContent>

      <TabsContent value="songs" className="mt-0 border-none p-0 outline-none">
        {defaultView === "songs" && (
          <div className="rounded-2xl border border-bpim-border bg-bpim-bg/40 p-1 shadow-xl backdrop-blur-md overflow-hidden">
            <SongsTable userId={userId} version={version} />
          </div>
        )}
      </TabsContent>

      <TabsContent value="logs" className="mt-0 border-none p-0 outline-none">
        {defaultView === "logs" && (
          <div className="rounded-2xl border border-bpim-border bg-bpim-bg/40 p-4 md:p-6 shadow-xl backdrop-blur-md">
            <LogFilterSection
              version={version}
              groupedBy={groupedBy}
              granularity={granularity}
            />
            <Text as="div" variant="inherit" marginTop="3xl">
              <LogsList
                userId={userId}
                version={version}
                groupedBy={groupedBy}
                granularity={granularity}
              />
            </Text>
          </div>
        )}
      </TabsContent>
    </UserProfileLayout>
  );
}

import { useRouter } from "next/router";
import { useUser } from "@/contexts/users/UserContext";
import LogsList from "@/components/partials/common/Logs/LogsList";
import PublicLogsCard from "@/components/partials/common/Logs/PublicLogsCard";
import { Meta } from "@/components/partials/common/PageChrome/Head";
import { PageContainer } from "@/components/partials/common/PageChrome/Header";
import { ScrollText as PageHeadingIcon } from "lucide-react";
import PageHeading from "@/components/ui/complex/page/page-heading";
import DashboardLayout from "@/components/partials/shell/DashboardLayout";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import UserProfileLayout from "@/components/partials/common/Profile/Layout/layout";
import ProfileMeta from "@/components/partials/common/Profile/Meta";
import { getVersionNameFromNumber } from "@/constants/iidx/versionTitles";
import LogFilterSection from "@/components/partials/common/Logs/VersionSelector/ui";
import { useTranslation } from "@/hooks/common/useTranslation";
import { useIsOwnProfile } from "@/hooks/users/useIsOwnProfile";
import { Stack } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

export default function LogsPage() {
  const router = useRouter();
  const { user, isLoading: isUserLoading } = useUser();
  const { t } = useTranslation();

  const { userId, version, groupedBy, granularity } = router.query;
  const uid = (userId as string) || "";
  const v = (version as string) || latestVersion;
  const g = (groupedBy as string) || "lastPlayed";
  const gr = (granularity as string) || "day";

  const isOwnProfile = useIsOwnProfile(userId);
  const isOwnedByMe = !isUserLoading && isOwnProfile;

  const logsContent = (
    <Stack gap="xl">
      <PublicLogsCard isOwnProfile={isOwnedByMe}>
        <LogFilterSection version={v} groupedBy={g} granularity={gr} />

        <Text as="div" variant="inherit" marginTop="3xl">
          <LogsList userId={uid} version={v} groupedBy={g} granularity={gr} />
        </Text>
      </PublicLogsCard>
    </Stack>
  );

  if (isUserLoading) return null;

  if (isOwnedByMe && user?.userId !== undefined) {
    return (
      <DashboardLayout>
        <Meta title={t("page.logs.title")} noIndex />
        <PageHeading
          icon={PageHeadingIcon}
          title={t("page.logs.title")}
          description={t("page.logs.desc")}
        />
        <PageContainer>{logsContent}</PageContainer>
      </DashboardLayout>
    );
  }

  return (
    <UserProfileLayout userId={uid} currentTab="logs">
      <ProfileMeta
        title={t("page.logs.publicTitle")}
        description={`${t("profile.desc.logsPre")}${getVersionNameFromNumber(v)}${t("profile.desc.logsPost")}`}
      />
      {logsContent}
    </UserProfileLayout>
  );
}

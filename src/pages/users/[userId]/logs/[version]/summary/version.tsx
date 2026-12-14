import LogsSummaryPageShell from "@/components/partials/shell/LogsSummaryPageShell";
import PublicLogsCard from "@/components/partials/common/Logs/PublicLogsCard";
import DashboardLayout from "@/components/partials/shell/DashboardLayout";
import UserProfileLayout from "@/components/partials/common/Profile/Layout/layout";
import ProfileMeta from "@/components/partials/common/Profile/Meta";
import { PageContainer } from "@/components/partials/common/PageChrome/Header";
import { ScrollText as PageHeadingIcon } from "lucide-react";
import PageHeading from "@/components/ui/complex/page/page-heading";
import { getVersionNameFromNumber } from "@/constants/iidx/versionTitles";
import VersionCompareContent from "@/components/partials/features/Logs/VersionCompare";
import { useTranslation } from "@/hooks/common/useTranslation";

export default function VersionSummaryPage() {
  const { t } = useTranslation();

  return (
    <LogsSummaryPageShell
      ownProfile={({ userId, version }) => (
        <DashboardLayout>
          <PageHeading icon={PageHeadingIcon}
            title={`${getVersionNameFromNumber(version)}${t("page.versionSummary.titleSuffix")}`}
            description={t("page.versionSummary.desc")}
          />
          <PageContainer>
            <VersionCompareContent userId={userId} version={version} />
          </PageContainer>
        </DashboardLayout>
      )}
      publicProfile={({ userId, version }) => (
        <UserProfileLayout userId={userId} currentTab="logs">
          <ProfileMeta
            title={`${getVersionNameFromNumber(version)}${t("page.versionSummary.titleSuffix")}`}
          />
          <PublicLogsCard>
            <VersionCompareContent
              isPublicPage
              userId={userId}
              version={version}
            />
          </PublicLogsCard>
        </UserProfileLayout>
      )}
    />
  );
}

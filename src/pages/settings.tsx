import { useUser } from "@/contexts/users/UserContext";
import { useTranslation } from "@/hooks/common/useTranslation";
import DashboardLayout from "@/components/partials/shell/DashboardLayout";
import {
  PageContainer,
  PageHeader,
} from "@/components/ui/complex/layout/page-header/page-header";
import TransferUi from "@/components/partials/features/Settings/Transfer";
import AccountSettingsUi from "@/components/partials/features/Settings/AccountSettings/ui";
import LinkedAccountsUi from "@/components/partials/features/Settings/LinkedAccounts";
import ViewPermissionsSettingsUi from "@/components/partials/features/Settings/ViewPermissions";
import AccountDeletionUi from "@/components/partials/features/Settings/AccountDeletion";
import ApiKeyUi from "@/components/partials/features/Settings/APIKey";
import OAuthClientUi from "@/components/partials/features/Settings/OAuthClient";
import { Meta } from "@/components/partials/common/PageChrome/Head";
import { PageLoader } from "@/components/ui/loading-spinner";
import ThemeSettingsUi from "@/components/partials/features/Settings/ThemeSettings";
import DataExportUi from "@/components/partials/features/Settings/DataExport";
import LayoutSettingsUi from "@/components/partials/features/Settings/LayoutSettings";
import LanguageSettingsUi from "@/components/partials/features/Settings/LanguageSettings/ui";
import RequireAuth from "@/components/partials/shell/RequireAuth";
import VideoAnalysisStatsUi from "@/components/partials/features/Settings/VideoAnalysisStats";
import Flex from "@/components/ui/complex/layout/box/flex";

export default function SettingsPage() {
  const { isLoading, fbUser } = useUser();
  const { t } = useTranslation();

  return (
    <RequireAuth
      isLoading={isLoading}
      isAuthenticated={!!fbUser}
      loadingFallback={<PageLoader />}
      meta={<Meta noIndex title={t("page.settings.title")} />}
    >
      <DashboardLayout>
        <Meta noIndex title={t("page.settings.title")} />
        <PageHeader
          title={t("page.settings.title")}
          description={t("page.settings.desc")}
        />

        <PageContainer>
          <Flex direction="col" gap={6}>
            <AccountSettingsUi />
            <LinkedAccountsUi />
            <ViewPermissionsSettingsUi />
            <LanguageSettingsUi />
            <TransferUi />

            <ApiKeyUi />
            <OAuthClientUi />

            <LayoutSettingsUi />
            <ThemeSettingsUi />
            <VideoAnalysisStatsUi />
            <DataExportUi />
            <AccountDeletionUi />
          </Flex>
        </PageContainer>
      </DashboardLayout>
    </RequireAuth>
  );
}

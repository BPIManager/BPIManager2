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
import NextTargetSettingsUi from "@/components/partials/features/Settings/NextTargetSettings";
import LanguageSettingsUi from "@/components/partials/features/Settings/LanguageSettings/ui";
import RequireAuth from "@/components/partials/shell/RequireAuth";
import VideoAnalysisStatsUi from "@/components/partials/features/Settings/VideoAnalysisStats";
import Flex from "@/components/ui/complex/layout/box/flex";
import { SettingGroup } from "@/components/ui/complex/form/setting-row/setting-row";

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
            <SettingGroup title={t("settings.group.account")}>
              <AccountSettingsUi />
              <LinkedAccountsUi />
              <ViewPermissionsSettingsUi />
            </SettingGroup>
            <SettingGroup
              title={t("settings.group.display")}
              note={t("dashLayout.savedOnDevice")}
            >
              <LanguageSettingsUi />
              <ThemeSettingsUi />
              <LayoutSettingsUi />
              <NextTargetSettingsUi />
            </SettingGroup>
            <SettingGroup title={t("settings.group.connect")}>
              <ApiKeyUi />
              <OAuthClientUi />
            </SettingGroup>
            <SettingGroup title={t("settings.group.data")}>
              <DataExportUi />
              <TransferUi />
              <VideoAnalysisStatsUi />
              <AccountDeletionUi />
            </SettingGroup>
          </Flex>
        </PageContainer>
      </DashboardLayout>
    </RequireAuth>
  );
}

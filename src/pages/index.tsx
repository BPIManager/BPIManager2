import { useUser } from "@/contexts/users/UserContext";
import DashboardLayout from "@/components/partials/shell/DashboardLayout";
import { Meta } from "@/components/partials/common/PageChrome/Head";
import LoginPage from "@/components/partials/features/LogIn/ui";
import { DashBoardFilter } from "@/components/partials/common/DashBoard/Filter";
import ActivitySection from "@/components/partials/common/DashBoard/ActivityCalendar";
import CurrentBpiSection from "@/components/partials/common/DashBoard/CurrentBpi";
import { RankDistributionSection } from "@/components/partials/common/DashBoard/DJRankDistribution";
import { BpiDistributionSection } from "@/components/partials/common/DashBoard/BPIDistribution";
import VersionCountDistributionSection from "@/components/partials/common/DashBoard/VersionCountDistribution";
import BpmBpiDistributionSection from "@/components/partials/common/DashBoard/BpmBpiDistribution";
import { FilterProvider } from "@/contexts/stats/FilterContext";
import { PageContainer } from "@/components/partials/common/PageChrome/Header";
import { LayoutDashboard as PageHeadingIcon } from "lucide-react";
import PageHeading from "@/components/ui/complex/page/page-heading";
import RankingTabsCard from "@/components/partials/common/DashBoard/RecommendedCard";
import RadarSection from "@/components/partials/common/DashBoard/Radar/RadarSection";
import RivalWinLossSummary from "@/components/partials/common/DashBoard/Rivals";
import BpiHistorySection from "@/components/partials/common/DashBoard/TotalBPIHistory";
import BpiBoxStatsSection from "@/components/partials/common/DashBoard/BpiBoxStats";
import { PageLoader } from "@/components/ui/loading-spinner";
import { useState } from "react";
import NoDataAlert from "@/components/partials/common/DashBoard/NoData";
import BpiChangeNotice from "@/components/partials/common/DashBoard/BpiChangeNotice";
import MonthlyReviewNotice from "@/components/partials/common/DashBoard/MonthlyReviewNotice";
import IidxTowerSection from "@/components/partials/common/DashBoard/IidxTowerCard";
import OfficialArenaHistorySection from "@/components/partials/common/DashBoard/OfficialArenaHistoryCard";
import OptimizerProgressSection from "@/components/partials/common/DashBoard/OptimizerProgress";
import { Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import DashboardLayoutSettingsModal from "@/components/partials/common/DashBoard/LayoutSettings";
import { useLayoutConfig } from "@/hooks/dashboard/useLayoutConfig";
import { WidgetId } from "@/types/dashboard/layout";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/hooks/common/useTranslation";
import { API_V2_PREFIX } from "@/constants/logic/apiEndpoints";
import { SITE_URL } from "@/constants/site/url";
import { Stack } from "@/components/ui/complex/layout/layout";

function WidgetRenderer({
  id,
  userId,
  setNodata,
}: {
  id: WidgetId;
  userId: string;
  setNodata: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  switch (id) {
    case "currentBpi":
      return <CurrentBpiSection userId={userId} />;
    case "activity":
      return <ActivitySection setNodata={setNodata} userId={userId} />;
    case "rankDistribution":
      return <RankDistributionSection myUserId={userId} showListAction />;
    case "bpiDistribution":
      return <BpiDistributionSection myUserId={userId} showListAction />;
    case "versionCountDistribution":
      return (
        <VersionCountDistributionSection myUserId={userId} showCompareAction />
      );
    case "bpmBpiDistribution":
      return <BpmBpiDistributionSection myUserId={userId} showListAction />;
    case "bpiHistory":
      return <BpiHistorySection myUserId={userId} />;
    case "bpiBoxStats":
      return <BpiBoxStatsSection userId={userId} />;
    case "rivalWinLoss":
      return <RivalWinLossSummary userId={userId} />;
    case "radar":
      return <RadarSection userId={userId} showListAction />;
    case "iidxTower":
      return <IidxTowerSection userId={userId} />;
    case "rankingTabs":
      return <RankingTabsCard userId={userId} />;
    case "officialArenaHistory":
      return <OfficialArenaHistorySection userId={userId} showActivePlayers />;
    case "optimizerProgress":
      return <OptimizerProgressSection userId={userId} />;
    default:
      return null;
  }
}

export default function DashboardPage() {
  const { isLoading: isUserLoading, fbUser } = useUser();
  const [nodata, setNodata] = useState<boolean>(false);
  const [isLayoutSettingsOpen, setIsLayoutSettingsOpen] = useState(false);
  const { config, updateConfig, hydrated } = useLayoutConfig();
  const { t } = useTranslation();

  if (isUserLoading) {
    // 未認証判定が終わる前の初回レンダー（＝クローラが見る静的HTML）でも
    // マーケティング用のMeta（LoginPageと同内容）が出るようにする
    return (
      <>
        <Meta
          title=""
          description={t("login.subTitle")}
          ogImage={`${SITE_URL}${API_V2_PREFIX}/site/ogp-sample`}
        />
        <PageLoader size="lg" />
      </>
    );
  }

  if (!fbUser) return <LoginPage />;

  const visibleMainWidgets = config.widgets.filter(
    (w) => w.section === "main" && w.visible,
  );
  const visibleSidebarWidgets = config.widgets.filter(
    (w) => w.section === "sidebar" && w.visible,
  );
  const hasSidebar = visibleSidebarWidgets.length > 0;

  return (
    <FilterProvider>
      <Meta noIndex title={t("page.dashboard.title")} />

      {hydrated && (
        <DashboardLayoutSettingsModal
          isOpen={isLayoutSettingsOpen}
          onClose={() => setIsLayoutSettingsOpen(false)}
          config={config}
          onSave={updateConfig}
        />
      )}

      <DashboardLayout>
        <PageHeading
          icon={PageHeadingIcon}
          title={t("page.dashboard.title")}
          description={t("page.dashboard.desc")}
          rightElement={
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsLayoutSettingsOpen(true)}
              foreground="muted"
              hoverForeground="text"
              display="flex"
              align="center"
              gap="sm"
            >
              <Settings2 className="h-4 w-4" />
              <span>{t("page.dashboard.editLayout")}</span>
            </Button>
          }
        />

        <PageContainer>
          <Stack gap="3xl">
            <MonthlyReviewNotice />
            <BpiChangeNotice />
            <DashBoardFilter withCompare />
            {nodata && <NoDataAlert />}

            <div
              className={cn(
                "grid grid-cols-1 items-start gap-6",
                hasSidebar && "lg:grid-cols-2 2xl:grid-cols-3",
              )}
            >
              <div
                className={cn(
                  "flex flex-col gap-4",
                  hasSidebar && "2xl:col-span-2",
                )}
              >
                <div
                  className={cn(
                    "grid gap-4",
                    config.mainCols === 2
                      ? "grid-cols-1 sm:grid-cols-2"
                      : "grid-cols-1",
                  )}
                >
                  {visibleMainWidgets.map((widget) => (
                    <div
                      key={widget.id}
                      className={cn(
                        config.mainCols === 2 && widget.width === "full"
                          ? "sm:col-span-2"
                          : "",
                      )}
                    >
                      <WidgetRenderer
                        id={widget.id}
                        userId={fbUser.uid}
                        setNodata={setNodata}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {hasSidebar && (
                <Stack asChild gap="3xl">
                  <aside className="lg:sticky lg:top-24 lg:h-fit">
                    {visibleSidebarWidgets.map((widget) => (
                      <WidgetRenderer
                        key={widget.id}
                        id={widget.id}
                        userId={fbUser.uid}
                        setNodata={setNodata}
                      />
                    ))}
                  </aside>
                </Stack>
              )}
            </div>
          </Stack>
        </PageContainer>
      </DashboardLayout>
    </FilterProvider>
  );
}

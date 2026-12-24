import { useUser } from "@/contexts/users/UserContext";
import DashboardLayout from "@/components/partials/shell/DashboardLayout";
import { Meta } from "@/components/partials/common/PageChrome/Head";
import LoginPage from "@/components/partials/features/LogIn/ui";
import { DashBoardFilter } from "@/components/partials/common/DashBoard/Filter";
import ActivitySection, {
  NoActivityNotice,
} from "@/components/partials/common/DashBoard/ActivityCalendar";
import CurrentBpiSection from "@/components/partials/common/DashBoard/CurrentBpi";
import { RankDistributionSection } from "@/components/partials/common/DashBoard/DJRankDistribution";
import { BpiDistributionSection } from "@/components/partials/common/DashBoard/BPIDistribution";
import VersionCountDistributionSection from "@/components/partials/common/DashBoard/VersionCountDistribution";
import BpmBpiDistributionSection from "@/components/partials/common/DashBoard/BpmBpiDistribution";
import { FilterProvider } from "@/contexts/stats/FilterContext";
import {
  PageContainer,
  PageHeader,
} from "@/components/ui/complex/layout/page-header/page-header";
import RankingTabsCard from "@/components/partials/common/DashBoard/RecommendedCard";
import RadarSection from "@/components/partials/common/DashBoard/Radar/RadarSection";
import RivalWinLossSummary from "@/components/partials/common/DashBoard/Rivals";
import BpiHistorySection from "@/components/partials/common/DashBoard/TotalBPIHistory";
import BpiBoxStatsSection from "@/components/partials/common/DashBoard/BpiBoxStats";
import { PageLoader } from "@/components/ui/loading-spinner";
import { useState } from "react";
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
import { useTranslation } from "@/hooks/common/useTranslation";
import { API_V2_PREFIX } from "@/constants/logic/apiEndpoints";
import { SITE_URL } from "@/constants/site/url";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import RiseIn from "@/components/ui/complex/media/rise-in/rise-in";
import Grid from "@/components/ui/complex/layout/box/grid";

function WidgetRenderer({
  id,
  userId,
}: {
  id: WidgetId;
  userId: string;
}) {
  switch (id) {
    case "currentBpi":
      return <CurrentBpiSection userId={userId} />;
    case "activity":
      return <ActivitySection userId={userId} />;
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

  // 保存済みレイアウトを読むまでは何も描画せず、非表示ウィジェットの取得や並び替えのちらつきを避ける
  const visibleMainWidgets = hydrated
    ? config.widgets.filter((w) => w.section === "main" && w.visible)
    : [];
  const visibleSidebarWidgets = hydrated
    ? config.widgets.filter((w) => w.section === "sidebar" && w.visible)
    : [];
  const showsActivity = [...visibleMainWidgets, ...visibleSidebarWidgets].some(
    (w) => w.id === "activity",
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
        <PageHeader
          title={t("page.dashboard.title")}
          description={t("page.dashboard.desc")}
          inlineAction
          rightElement={
            <Flex asChild align="center" gap={1.5} tone="muted">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsLayoutSettingsOpen(true)}
              >
                <Box as={Settings2} h={4} w={4} />
                <span>{t("page.dashboard.editLayout")}</span>
              </Button>
            </Flex>
          }
        />

        <PageContainer>
          <Flex direction="col" gap={{ base: 3, lg: 6 }}>
            <MonthlyReviewNotice />
            <BpiChangeNotice />
            <DashBoardFilter withCompare />
            {showsActivity && <NoActivityNotice userId={fbUser.uid} />}

            <Grid
              cols={{
                base: 1,
                lg: hasSidebar ? 2 : undefined,
                "2xl": hasSidebar ? 3 : undefined,
              }}
              align="start"
              gap={{ base: 3, lg: 6 }}
            >
              <Flex
                direction="col"
                gap={{ base: 3, lg: 4 }}
                colSpan={{ "2xl": hasSidebar ? 2 : undefined }}
              >
                <Grid
                  gap={{ base: 3, lg: 4 }}
                  cols={{ base: 1, sm: config.mainCols === 2 ? 2 : undefined }}
                >
                  {visibleMainWidgets.map((widget, i) => (
                    <Box
                      asChild
                      key={widget.id}
                      colSpan={{
                        sm:
                          config.mainCols === 2 && widget.width === "full"
                            ? 2
                            : undefined,
                      }}
                    >
                      <RiseIn index={i}>
                        <WidgetRenderer id={widget.id} userId={fbUser.uid} />
                      </RiseIn>
                    </Box>
                  ))}
                </Grid>
              </Flex>

              {hasSidebar && (
                <Flex
                  as="aside"
                  direction="col"
                  gap={{ base: 3, lg: 6 }}
                  position={{ lg: "sticky" }}
                  top={{ lg: 24 }}
                  h={{ lg: "fit" }}
                >
                  {visibleSidebarWidgets.map((widget, i) => (
                    <RiseIn key={widget.id} index={i}>
                      <WidgetRenderer id={widget.id} userId={fbUser.uid} />
                    </RiseIn>
                  ))}
                </Flex>
              )}
            </Grid>
          </Flex>
        </PageContainer>
      </DashboardLayout>
    </FilterProvider>
  );
}

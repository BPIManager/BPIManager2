import { useCallback, useRef, useState } from "react";
import type { BpiHeroTone } from "@/components/ui/complex/iidx/bpi-hero/bpi-hero";
import {
  BpiHeroSheet,
  BpiHeroStage,
} from "@/components/ui/complex/iidx/bpi-hero/bpi-hero";
import { PageContainer } from "@/components/ui/complex/layout/page-header/page-header";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import WidgetGrid, {
  WidgetColumns,
} from "@/components/ui/complex/layout/widget-grid/widget-grid";
import { NoActivityNotice } from "@/components/partials/common/DashBoard/ActivityCalendar";
import DashboardLayoutSettingsModal from "@/components/partials/common/DashBoard/LayoutSettings";
import MonthlyReviewNotice from "@/components/partials/common/DashBoard/MonthlyReviewNotice";
import DashboardLayout from "@/components/partials/shell/DashboardLayout";
import { useUser } from "@/contexts/users/UserContext";
import { usePullDown } from "@/hooks/common/usePullDown";
import { useTranslation } from "@/hooks/common/useTranslation";
import { useHeroScroll } from "@/hooks/dashboard/useHeroScroll";
import { useLayoutConfig } from "@/hooks/dashboard/useLayoutConfig";
import { usePullGuide } from "@/hooks/dashboard/usePullGuide";
import { useTotalBpiHero } from "@/hooks/dashboard/useTotalBpiHero";
import { useScoredVersions } from "@/hooks/scores/useScoredVersions";
import { startAppImport } from "@/utils/common/nativeApp";
import { fillRows } from "@/utils/dashboard/fillRows";
import DashboardWidget from "./Widget";
import FilterBar from "./FilterBar";
import FirstScore from "./FirstScore";
import Hero from "./Hero";
import ImportSheet from "./ImportSheet";
import LevelPrefetch from "./LevelPrefetch";
import PullGuideSheet from "./PullGuideSheet";
import ShareSheet from "./ShareSheet";

/** HERO_LEVELS の順の、面の色 */
const TONES: BpiHeroTone[] = ["complement", "base", "between"];

const Dashboard = ({ userId }: { userId: string }) => {
  const { t } = useTranslation();
  const { config, updateConfig, hydrated } = useLayoutConfig();
  const hero = useTotalBpiHero(userId);
  const [isLayoutOpen, setIsLayoutOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const { user, error } = useUser();
  const { versions } = useScoredVersions(user ? userId : undefined);
  // プロフィールの登録前も含む。取得に失敗したときは、空と決めずにいつもの画面のままにする
  const isEmpty = user ? versions?.length === 0 : !error;
  const pullGuide = usePullGuide();
  const closeGuide = pullGuide.close;
  const isGuideOpen = pullGuide.isOpen && !!versions?.length;
  const openImport = useCallback(() => {
    closeGuide();
    if (!startAppImport()) setIsImportOpen(true);
  }, [closeGuide]);

  const stageRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const { isStuck, isTrailOn } = useHeroScroll(stageRef, heroRef, barRef);
  usePullDown(stageRef, openImport);

  // 保存済みレイアウトを読むまでは何も描画せず、非表示ウィジェットの取得や並び替えのちらつきを避ける
  const visible = hydrated ? config.widgets.filter((w) => w.visible) : [];
  const mainWidgets = fillRows(visible.filter((w) => w.section === "main"));
  const sidebarWidgets = visible.filter((w) => w.section === "sidebar");

  return (
    <>
      <DashboardLayout>
        <BpiHeroStage
          ref={stageRef}
          title={t("page.dashboard.title")}
          tone={TONES[hero.level.index] ?? "base"}
        >
          <Hero
            ref={heroRef}
            userId={userId}
            hero={hero}
            isTrailOn={isTrailOn}
            isTipHeld={isGuideOpen}
            isEmpty={isEmpty}
            onShare={() => setIsShareOpen(true)}
          />
          <BpiHeroSheet>
            <FilterBar
              ref={barRef}
              isStuck={isStuck}
              bpi={isEmpty ? undefined : hero.stats?.totalBpi}
              onEditLayout={() => setIsLayoutOpen(true)}
            />
            <PageContainer>
              <FirstScore
                isShown={isEmpty}
                onPaste={() => setIsImportOpen(true)}
              />
              {!isEmpty && (
                <Flex direction="col" gap={{ base: 3, lg: 6 }}>
                  <MonthlyReviewNotice />
                  {visible.some((w) => w.id === "activity") && (
                    <NoActivityNotice userId={userId} />
                  )}
                  <WidgetColumns
                    aside={
                      sidebarWidgets.length > 0 &&
                      sidebarWidgets.map((w, i) => (
                        <DashboardWidget
                          key={w.id}
                          id={w.id}
                          userId={userId}
                          index={i}
                        />
                      ))
                    }
                  >
                    <WidgetGrid cols={config.mainCols === 2 ? 2 : 1}>
                      {mainWidgets.map((w, i) => (
                        <Box
                          asChild
                          key={w.id}
                          colSpan={w.width === "full" ? "full" : undefined}
                        >
                          <DashboardWidget
                            id={w.id}
                            userId={userId}
                            index={i}
                          />
                        </Box>
                      ))}
                    </WidgetGrid>
                  </WidgetColumns>
                </Flex>
              )}
            </PageContainer>
          </BpiHeroSheet>
        </BpiHeroStage>
      </DashboardLayout>

      <LevelPrefetch
        userId={userId}
        ready={!isEmpty && !!hero.stats && !!hero.trail}
      />
      <ShareSheet
        open={isShareOpen}
        onOpenChange={setIsShareOpen}
        userId={userId}
        version={hero.version}
      />
      <PullGuideSheet open={isGuideOpen} onClose={closeGuide} />
      <ImportSheet open={isImportOpen} onOpenChange={setIsImportOpen} />
      {hydrated && (
        <DashboardLayoutSettingsModal
          isOpen={isLayoutOpen}
          onClose={() => setIsLayoutOpen(false)}
          config={config}
          onSave={updateConfig}
        />
      )}
    </>
  );
};

export default Dashboard;

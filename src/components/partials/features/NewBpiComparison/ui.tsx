import { useState } from "react";
import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import { AppTabsGroup, Tabs, TabsContent } from "@/components/ui/complex/tabs";
import { PageContainer } from "@/components/partials/common/PageChrome/Header";
import { ChartArea as PageHeadingIcon } from "lucide-react";
import PageHeading from "@/components/ui/complex/page/page-heading";
import { SectionLoader } from "@/components/ui/loading-spinner";
import { useTranslation } from "@/hooks/common/useTranslation";
import UserSearchBar from "./UserSearchBar";
import PlayersTab from "./PlayersTab";
import { NoticeCard, SummaryCards } from "./sections";
import ListTab from "./Tabs/ListTab";
import ChartTab from "./Tabs/ChartTab";
import type { Props } from "./types";
import { Stack } from "@/components/ui/complex/layout/layout";

export type { SortKey, AccessState, NewBpiRow } from "./types";

export default function NewBpiComparisonUi(props: Props) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("list");

  return (
    <>
      <PageHeading
        icon={PageHeadingIcon}
        title={t("page.newBpi.title")}
        description={t("page.newBpi.desc")}
      />
      <PageContainer>
        <Stack gap="xl">
          <UserSearchBar
            searchInput={props.searchInput}
            onSearchInputChange={props.onSearchInputChange}
            onSearch={props.onSearch}
            onReset={props.onReset}
            isViewingSelf={props.isViewingSelf}
            viewedUserName={props.viewedUserName}
          />

          {props.accessState === "not-found" && (
            <DashboardCard className="text-center text-sm text-muted-foreground">
              {t("newBpi.userSearch.notFound")}
            </DashboardCard>
          )}
          {props.accessState === "private" && (
            <DashboardCard className="text-center text-sm text-muted-foreground">
              {t("newBpi.userSearch.private")}
            </DashboardCard>
          )}
          {(props.accessState === "loading" ||
            (props.accessState === "ok" && props.isDataLoading)) && (
            <SectionLoader className="h-64 w-full" />
          )}

          {props.accessState === "ok" && !props.isDataLoading && (
            <>
              <NoticeCard />

              <SummaryCards
                currentTotalBpi={props.currentTotalBpi}
                newTotalBpi={props.newTotalBpi}
                comparableCount={props.comparableCount}
              />

              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <AppTabsGroup
                  aria-label={t("page.newBpi.title")}
                  visual="flat"
                  listClassName="w-full sm:w-fit"
                  tabs={[
                    { value: "list", label: t("newBpi.tab.list") },
                    { value: "chart", label: t("newBpi.tab.chart") },
                    { value: "players", label: t("newBpi.tab.players") },
                  ]}
                />
                <TabsContent value="list">
                  <ListTab
                    rows={props.rows}
                    sortKey={props.sortKey}
                    onSortKeyChange={props.onSortKeyChange}
                    radarCurrent={props.radarCurrent}
                    radarNew={props.radarNew}
                    listExpandedSongId={props.listExpandedSongId}
                    onToggleListSong={props.onToggleListSong}
                    selectedSongParams={props.selectedSongParams}
                    curveData={props.curveData}
                    scoreRateRows={props.scoreRateRows}
                    scoreRateMaxScore={props.scoreRateMaxScore}
                    selectedSongUserPoint={props.selectedSongUserPoint}
                  />
                </TabsContent>
                <TabsContent value="players">
                  <PlayersTab
                    onSelectUser={(targetUserId) => {
                      props.onSelectUser(targetUserId);
                      setActiveTab("list");
                    }}
                  />
                </TabsContent>
                <TabsContent value="chart">
                  <ChartTab
                    curveEligibleRows={props.curveEligibleRows}
                    selectedSongId={props.selectedSongId}
                    onSelectedSongIdChange={props.onSelectedSongIdChange}
                    curveData={props.curveData}
                    scoreRateRows={props.scoreRateRows}
                    scoreRateMaxScore={props.scoreRateMaxScore}
                    selectedSongUserPoint={props.selectedSongUserPoint}
                    selectedSongFormula={props.selectedSongFormula}
                    selectedSongSimulator={props.selectedSongSimulator}
                    selectedSongInitialScore={props.selectedSongInitialScore}
                  />
                </TabsContent>
              </Tabs>
            </>
          )}
        </Stack>
      </PageContainer>
    </>
  );
}

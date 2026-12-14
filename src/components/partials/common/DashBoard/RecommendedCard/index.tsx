import { useState } from "react";
import { useNeighborRecommendedInfinite } from "@/hooks/stats/useNeighborRecommended";
import { NeighborRecommendedItem } from "@/types/stats/neighborRecommended";
import SimpleRankItem from "./simpleRankItem";
import { useStatsFilter } from "@/contexts/stats/FilterContext";
import { SongWithScore } from "@/types/songs/score";
import SongDetailView from "@/components/partials/modal/SongDetail";
import NearLoseList from "./NearLose";
import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import InfiniteScrollContainer from "@/components/partials/common/ListControls/InfiniteScroll/ui";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { AppTabsGroup } from "@/components/ui/complex/tabs";
import HelpTooltip from "@/components/ui/help-tooltip";
import { useTranslation } from "@/hooks/common/useTranslation";
import { invalidateDashboardRankingCache } from "@/hooks/stats/dashboardRankingCache";
import { Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRankingTabs } from "@/hooks/dashboard/useRankingTabs";
import { isSavedTabKey } from "@/lib/dashboard/rankingTabs";
import SavedComparisonPanel from "./SavedComparison";
import TabSettingsDialog from "./TabSettings";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

const RankingCardHelpContent = () => {
  const { t } = useTranslation();
  return (
    <Stack asChild gap="lg">
      <div>
        <section>
          <Text
            className="border-b border-bpim-primary/30"
            variant="inherit"
            as="p"
            weight="bold"
            color="primary"
            marginBottom="xs"
          >
            {t("dashboard.ranking.help.mechanismTitle")}
          </Text>
          <p>
            {t("dashboard.ranking.help.mechanismBefore")}
            <Text variant="inherit" weight="bold" color="primary">
              {t("dashboard.ranking.help.mechanismBpiLabel")}
            </Text>
            {t("dashboard.ranking.help.mechanismMiddle")}
            <Text variant="inherit" weight="bold" color="warning">
              {t("dashboard.ranking.help.mechanismHighlight")}
            </Text>
            {t("dashboard.ranking.help.mechanismAfter")}
          </p>
        </section>

        <section>
          <Text
            className="border-b border-bpim-primary/30"
            variant="inherit"
            as="p"
            weight="bold"
            color="primary"
            marginBottom="xs"
          >
            {t("dashboard.ranking.help.tabsTitle")}
          </Text>
          <Stack asChild gap="md">
            <ul>
              <li>
                <Text variant="inherit" weight="bold">
                  {t("dashboard.ranking.help.weaponsLabel")}
                </Text>
                ：{t("dashboard.ranking.help.weaponsDesc")}
              </li>
              <li>
                <Text variant="inherit" weight="bold">
                  {t("dashboard.ranking.help.potentialLabel")}
                </Text>
                ：{t("dashboard.ranking.help.potentialDesc")}
              </li>
            </ul>
          </Stack>
        </section>

        <section>
          <Text
            className="border-b border-bpim-primary/30"
            variant="inherit"
            as="p"
            weight="bold"
            color="primary"
            marginBottom="xs"
          >
            {t("dashboard.ranking.help.nTitle")}
          </Text>
          <p>
            {t("dashboard.ranking.help.nBefore")}
            <Text variant="inherit" weight="bold">
              {t("dashboard.ranking.help.nHighlight")}
            </Text>
            {t("dashboard.ranking.help.nAfter")}
          </p>
        </section>

        <section className="bg-bpim-overlay/40 p-2 rounded text-[10px]">
          <p>{t("dashboard.ranking.help.note")}</p>
        </section>
      </div>
    </Stack>
  );
};

const NEIGHBOR_OPTIONS = [10, 20, 50] as const;
type NeighborN = (typeof NEIGHBOR_OPTIONS)[number];

interface NeighborInfiniteListProps {
  userId: string;
  type: "weapons" | "potential";
  n: NeighborN;
  onSelect: (item: NeighborRecommendedItem) => void;
}

const NeighborInfiniteList = ({
  userId,
  type,
  n,
  onSelect,
}: NeighborInfiniteListProps) => {
  const { levels, diffs, version } = useStatsFilter();
  const res = useNeighborRecommendedInfinite(
    userId,
    version,
    levels,
    diffs,
    type,
    n,
  );

  return (
    <InfiniteScrollContainer
      {...res}
      renderItem={(item: NeighborRecommendedItem, i: number) => (
        <SimpleRankItem
          key={`${item.songId}-${i}`}
          item={item}
          rank={i + 1}
          onClick={() => onSelect(item)}
        />
      )}
    />
  );
};

const RankingTabsCard = ({ userId }: { userId: string }) => {
  const { t } = useTranslation();
  const { version } = useStatsFilter();
  const [selectedSong, setSelectedSong] = useState<SongWithScore | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [tab, setTab] = useState<string>("weapons");
  const [neighborN, setNeighborN] = useState<NeighborN>(20);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const { entries, isLoading: tabsLoading, save } = useRankingTabs();

  const visibleTabs = entries.filter((e) => e.visible);
  // 選択中のタブが非表示にされた・削除された場合は先頭の表示タブへ寄せる
  const activeTab = visibleTabs.some((e) => e.key === tab)
    ? tab
    : (visibleTabs[0]?.key ?? "");
  const tabLabel = (key: string) => {
    const entry = entries.find((e) => e.key === key);
    if (entry?.comparison) return entry.comparison.name;
    return t(
      key === "weapons"
        ? "dashboard.ranking.weapons"
        : key === "potential"
          ? "dashboard.ranking.potential"
          : "dashboard.ranking.nearLose",
    );
  };

  const handleSongSelect = (item: SongWithScore) => {
    setSelectedSong(item);
    setIsDetailOpen(true);
  };

  return (
    <DashboardCard className="flex flex-col p-0 overflow-hidden border border-bpim-border">
      <Tabs
        value={activeTab}
        onValueChange={setTab}
        className="flex flex-col w-full"
      >
        <Inline gap="none" align="stretch">
          <div className="min-w-0 flex-1">
            {visibleTabs.length > 0 && (
              <AppTabsGroup
                visual="minimal"
                listClassName="overflow-x-auto"
                tabs={visibleTabs.map((e) => ({
                  value: e.key,
                  label: tabLabel(e.key),
                }))}
              />
            )}
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            marginY="xs"
            foreground="muted"
            hoverForeground="text"
            noShrink
            onClick={() => setIsSettingsOpen(true)}
            disabled={tabsLoading}
            aria-label={t("dashboard.ranking.settings.open")}
            title={t("dashboard.ranking.settings.open")}
          >
            <Settings2 />
          </Button>
        </Inline>

        {(activeTab === "weapons" || activeTab === "potential") && (
          <Inline
            borderSide="bottom"
            background="surface-1"
            gap="sm"
            align="center"
            paddingX="lg"
            paddingY="sm"
            border="default"
          >
            <Text variant="strong-small" color="subtle">
              {t("dashboard.ranking.neighbor")}
            </Text>
            {NEIGHBOR_OPTIONS.map((opt) => (
              <Button
                variant="unstyled"
                key={opt}
                onClick={() => setNeighborN(opt)}
                textSize={"10px"}
                textWeight={"bold"}
                paddingX={"sm"}
                paddingY={"micro"}
                radius={"base"}
                transition={"colors"}
                background={neighborN === opt ? "primary" : undefined}
                foreground={
                  !(neighborN === opt)
                    ? "muted"
                    : neighborN === opt
                      ? "white"
                      : undefined
                }
                hoverForeground={!(neighborN === opt) ? "text" : undefined}
              >
                {opt}
                {t("dashboard.ranking.neighborUnit")}
              </Button>
            ))}
            <Text as="div" variant="inherit" marginStart="auto">
              <HelpTooltip align="right">
                <RankingCardHelpContent />
              </HelpTooltip>
            </Text>
          </Inline>
        )}

        <div className="flex-1 overflow-y-auto custom-scrollbar h-112.5">
          <TabsContent
            value="weapons"
            className="m-0 p-0 focus-visible:outline-none"
          >
            <NeighborInfiniteList
              userId={userId}
              type="weapons"
              n={neighborN}
              onSelect={handleSongSelect}
            />
          </TabsContent>
          <TabsContent
            value="potential"
            className="m-0 p-0 focus-visible:outline-none"
          >
            <NeighborInfiniteList
              userId={userId}
              type="potential"
              n={neighborN}
              onSelect={handleSongSelect}
            />
          </TabsContent>
          <TabsContent
            value="nearLose"
            className="m-0 p-0 focus-visible:outline-none"
          >
            <NearLoseList userId={userId} onSelect={handleSongSelect} />
          </TabsContent>
          {visibleTabs
            .filter((e) => isSavedTabKey(e.key))
            .map((e) => (
              <TabsContent
                key={e.key}
                value={e.key}
                className="m-0 p-0 focus-visible:outline-none"
              >
                <SavedComparisonPanel
                  target={e.comparison?.targets[e.targetIndex]}
                  onSelect={handleSongSelect}
                />
              </TabsContent>
            ))}
          {visibleTabs.length === 0 && (
            <Text padding="3xl" as="p" variant="muted" align="center">
              {t("dashboard.ranking.noTabs")}
            </Text>
          )}
        </div>
      </Tabs>

      {isSettingsOpen && (
        <TabSettingsDialog
          isOpen
          entries={entries}
          onSave={save}
          onClose={() => setIsSettingsOpen(false)}
        />
      )}

      {isDetailOpen && selectedSong && (
        <SongDetailView
          song={selectedSong}
          isOpen={isDetailOpen}
          onClose={() => setIsDetailOpen(false)}
          defaultTab={activeTab === "nearLose" ? "rivals" : "stats"}
          userId={userId}
          version={version}
          songDomain="bpi"
          onSaved={() => invalidateDashboardRankingCache(userId)}
        />
      )}
    </DashboardCard>
  );
};

export default RankingTabsCard;

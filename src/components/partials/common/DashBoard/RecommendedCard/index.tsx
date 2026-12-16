import { useState } from "react";
import { useNeighborRecommendedInfinite } from "@/hooks/stats/useNeighborRecommended";
import { NeighborRecommendedItem } from "@/types/stats/neighborRecommended";
import SimpleRankItem from "./simpleRankItem";
import { useStatsFilter } from "@/contexts/stats/FilterContext";
import { SongWithScore } from "@/types/songs/score";
import SongDetailView from "@/components/partials/modal/SongDetail";
import NearLoseList from "./NearLose";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import InfiniteScrollContainer from "@/components/partials/common/ListControls/InfiniteScroll/ui";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { AppTabsGroup } from "@/components/ui/complex/navigation/tabs/tabs";
import HelpTooltip from "@/components/ui/complex/feedback/help-tooltip/help-tooltip";
import { useTranslation } from "@/hooks/common/useTranslation";
import { invalidateDashboardRankingCache } from "@/hooks/stats/dashboardRankingCache";
import { Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRankingTabs } from "@/hooks/dashboard/useRankingTabs";
import { isSavedTabKey } from "@/lib/dashboard/rankingTabs";
import SavedComparisonPanel from "./SavedComparison";
import TabSettingsDialog from "./TabSettings";
import SegmentedControl from "@/components/ui/complex/navigation/segmented-control/segmented-control";
import EmptyState from "@/components/ui/complex/feedback/empty-state/empty-state";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

const RankingCardHelpContent = () => {
  const { t } = useTranslation();
  return (
    <Flex direction="col" gap={3}>
      <section>
        <Text
          as="p"
          fontWeight="bold"
          color="bpim-primary"
          borderB
          borderColor="bpim-primary/30"
          mb={1}
        >
          {t("dashboard.ranking.help.mechanismTitle")}
        </Text>
        <p>
          {t("dashboard.ranking.help.mechanismBefore")}
          <Text color="bpim-primary" fontWeight="bold">
            {t("dashboard.ranking.help.mechanismBpiLabel")}
          </Text>
          {t("dashboard.ranking.help.mechanismMiddle")}
          <Text color="bpim-warning" fontWeight="bold">
            {t("dashboard.ranking.help.mechanismHighlight")}
          </Text>
          {t("dashboard.ranking.help.mechanismAfter")}
        </p>
      </section>

      <section>
        <Text
          as="p"
          fontWeight="bold"
          color="bpim-primary"
          borderB
          borderColor="bpim-primary/30"
          mb={1}
        >
          {t("dashboard.ranking.help.tabsTitle")}
        </Text>
        <Flex as="ul" direction="col" gap={2}>
          <li>
            <Text fontWeight="bold">
              {t("dashboard.ranking.help.weaponsLabel")}
            </Text>
            ：{t("dashboard.ranking.help.weaponsDesc")}
          </li>
          <li>
            <Text fontWeight="bold">
              {t("dashboard.ranking.help.potentialLabel")}
            </Text>
            ：{t("dashboard.ranking.help.potentialDesc")}
          </li>
        </Flex>
      </section>

      <section>
        <Text
          as="p"
          fontWeight="bold"
          color="bpim-primary"
          borderB
          borderColor="bpim-primary/30"
          mb={1}
        >
          {t("dashboard.ranking.help.nTitle")}
        </Text>
        <p>
          {t("dashboard.ranking.help.nBefore")}
          <Text fontWeight="bold">
            {t("dashboard.ranking.help.nHighlight")}
          </Text>
          {t("dashboard.ranking.help.nAfter")}
        </p>
      </section>

      <Box as="section" bg="bpim-overlay/40" p={2} rounded fontSize="2xs">
        <p>{t("dashboard.ranking.help.note")}</p>
      </Box>
    </Flex>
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
    <Flex
      asChild
      direction="col"
      p={0}
      overflow="hidden"
      border
      borderColor="bpim-border"
    >
      <DashCard>
        <Flex asChild direction="col" w="full">
          <Tabs value={activeTab} onValueChange={setTab}>
            <Flex align="stretch">
              <Box minW={0} flex={1}>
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
              </Box>
              <Box
                asChild
                m={1}
                shrink={0}
                color="bpim-muted"
                _hover={{ color: "bpim-text" }}
              >
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => setIsSettingsOpen(true)}
                  disabled={tabsLoading}
                  aria-label={t("dashboard.ranking.settings.open")}
                  title={t("dashboard.ranking.settings.open")}
                >
                  <Settings2 />
                </Button>
              </Box>
            </Flex>

            {(activeTab === "weapons" || activeTab === "potential") && (
              <Flex
                align="center"
                gap={1.5}
                px={3}
                py={1.5}
                borderB
                borderColor="bpim-border"
              >
                <Text fontSize="2xs" fontWeight="bold" color="bpim-subtle">
                  {t("dashboard.ranking.neighbor")}
                </Text>
                <SegmentedControl
                  size="sm"
                  label={t("dashboard.ranking.neighbor")}
                  value={neighborN}
                  onChange={setNeighborN}
                  options={NEIGHBOR_OPTIONS.map((opt) => ({
                    value: opt,
                    label: `${opt}${t("dashboard.ranking.neighborUnit")}`,
                  }))}
                />
                <Box ml="auto">
                  <HelpTooltip align="right">
                    <RankingCardHelpContent />
                  </HelpTooltip>
                </Box>
              </Flex>
            )}

            <Box flex={1} overflowY="auto" h={112.5}>
              <Box asChild m={0} p={0} _focusVisible={{ outline: "none" }}>
                <TabsContent value="weapons">
                  <NeighborInfiniteList
                    userId={userId}
                    type="weapons"
                    n={neighborN}
                    onSelect={handleSongSelect}
                  />
                </TabsContent>
              </Box>
              <Box asChild m={0} p={0} _focusVisible={{ outline: "none" }}>
                <TabsContent value="potential">
                  <NeighborInfiniteList
                    userId={userId}
                    type="potential"
                    n={neighborN}
                    onSelect={handleSongSelect}
                  />
                </TabsContent>
              </Box>
              <Box asChild m={0} p={0} _focusVisible={{ outline: "none" }}>
                <TabsContent value="nearLose">
                  <NearLoseList userId={userId} onSelect={handleSongSelect} />
                </TabsContent>
              </Box>
              {visibleTabs
                .filter((e) => isSavedTabKey(e.key))
                .map((e) => (
                  <Box
                    asChild
                    key={e.key}
                    m={0}
                    p={0}
                    _focusVisible={{ outline: "none" }}
                  >
                    <TabsContent value={e.key}>
                      <SavedComparisonPanel
                        target={e.comparison?.targets[e.targetIndex]}
                        onSelect={handleSongSelect}
                      />
                    </TabsContent>
                  </Box>
                ))}
              {visibleTabs.length === 0 && (
                <EmptyState
                  size="compact"
                  title={t("dashboard.ranking.noTabs")}
                />
              )}
            </Box>
          </Tabs>
        </Flex>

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
      </DashCard>
    </Flex>
  );
};

export default RankingTabsCard;

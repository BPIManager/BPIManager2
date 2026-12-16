"use client";

import { useState } from "react";
import type { SongDetailSubject } from "@/utils/songs/songDetailMode";
import { hasBpiData } from "@/utils/songs/songDetailMode";
import type { SongCompareTarget } from "@/types/songs/compareTarget";
import RivalRankingBody from "./RivalRankingBody";
import GlobalRankingBody from "./GlobalRankingBody";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import { versionsNonDisabledCollection } from "@/constants/iidx/versionTitles";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { AppTabsGroup } from "@/components/ui/complex/navigation/tabs/tabs";
import RivalComparisonModal from "@/components/partials/modal/RivalComparison";
import { useRadar } from "@/hooks/stats/useRadar";
import { useUser } from "@/contexts/users/UserContext";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import FilterField from "@/components/ui/complex/form/filter-field/filter-field";

export default function RivalsRanking({
  song,
  highlightUserId,
  scoreOwnerId,
  compareTargets,
}: {
  song: SongDetailSubject;
  highlightUserId?: string;
  scoreOwnerId?: string;
  /** /analytics 等の比較対象。ランキングに差し込み、ラベルを付ける */
  compareTargets?: SongCompareTarget[];
}) {
  const { t } = useTranslation();
  const { fbUser } = useUser();
  const [version, setVersion] = useState<string>(latestVersion);
  const [tab, setTab] = useState<"rivals" | "global">("rivals");
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { radar: viewerRadar } = useRadar(fbUser?.uid, [], [], version);
  const notes = hasBpiData(song) ? undefined : song.notes;
  // 他ユーザーのスコアを表示中の曲データは自分のスコアとして扱わない
  const myScore =
    !scoreOwnerId || scoreOwnerId === fbUser?.uid ? song : undefined;

  const handleNavigate = (userId: string) => {
    setSelectedUserId(userId);
    setIsModalOpen(true);
  };

  return (
    <Flex direction="col" gap={4}>
      <Surface variant="sunken" padding="lg">
        <FilterField
          label={t("filter.label.version")}
          htmlFor="song-rivals-version"
        >
          <Select value={version} onValueChange={setVersion}>
            <Box asChild w="full" h={9} textStyle="body" tone="default">
              <SelectTrigger id="song-rivals-version">
                <SelectValue placeholder={t("logs.versionPlaceholder")} />
              </SelectTrigger>
            </Box>
            <SelectContent>
              {versionsNonDisabledCollection.map((v) => (
                <Box asChild key={v.value} textStyle="body">
                  <SelectItem value={v.value}>{v.label}</SelectItem>
                </Box>
              ))}
            </SelectContent>
          </Select>
        </FilterField>
      </Surface>

      <Tabs value={tab} onValueChange={(v) => setTab(v as "rivals" | "global")}>
        <AppTabsGroup
          visual="flat"
          tabs={[
            { value: "rivals", label: t("songDetail.rivals.tabRivals") },
            { value: "global", label: t("songDetail.rivals.tabGlobal") },
          ]}
        />

        <TabsContent value="rivals">
          <RivalRankingBody
            songId={song.songId}
            version={version}
            myScore={myScore}
            song={song}
            notes={notes}
            onNavigate={handleNavigate}
            highlightUserId={highlightUserId}
            compareTargets={compareTargets}
          />
        </TabsContent>

        <TabsContent value="global">
          <GlobalRankingBody
            songId={song.songId}
            version={version}
            notes={notes}
            onNavigate={handleNavigate}
            highlightUserId={highlightUserId}
            compareTargets={compareTargets}
            song={song}
          />
        </TabsContent>
      </Tabs>

      {selectedUserId && (
        <RivalComparisonModal
          rivalId={selectedUserId}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          viewerRadar={viewerRadar ?? {}}
        />
      )}
    </Flex>
  );
}

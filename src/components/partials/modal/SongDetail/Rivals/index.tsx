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
import { AppTabsGroup } from "@/components/ui/complex/tabs";
import RivalComparisonModal from "@/components/partials/modal/RivalComparison";
import { useRadar } from "@/hooks/stats/useRadar";
import { useUser } from "@/contexts/users/UserContext";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Stack } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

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
    <Stack gap="xl">
      <div className="rounded-xl border border-bpim-border bg-bpim-bg/40 p-4">
        <Stack gap="md">
          <Text
            as="label"
            variant="inherit"
            size="10px"
            weight="bold"
            tracking="widest"
            color="muted"
            transform="uppercase"
          >
            Version
          </Text>
          <Select value={version} onValueChange={setVersion}>
            <SelectTrigger className="w-full h-8 border-bpim-border bg-bpim-bg/20 text-xs text-bpim-text focus:ring-blue-500">
              <SelectValue placeholder="Select version" />
            </SelectTrigger>
            <SelectContent className="border-bpim-border bg-bpim-bg">
              {versionsNonDisabledCollection.map((v) => (
                <SelectItem key={v.value} value={v.value} className="text-xs">
                  {v.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Stack>
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as "rivals" | "global")}>
        <AppTabsGroup
          visual="flat"
          tabs={[
            { value: "rivals", label: t("songDetail.rivals.tabRivals") },
            { value: "global", label: t("songDetail.rivals.tabGlobal") },
          ]}
        />

        <TabsContent value="rivals" className="mt-4">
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

        <TabsContent value="global" className="mt-4">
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
    </Stack>
  );
}

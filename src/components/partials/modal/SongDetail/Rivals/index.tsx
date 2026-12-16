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
import Text from "@/components/ui/complex/layout/box/text";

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
      <Box rounded="xl" border borderColor="bpim-border" bg="bpim-bg/40" p={4}>
        <Flex direction="col" gap={2}>
          <Text as="label" fontSize="2xs" fontWeight="bold" color="bpim-muted">
            Version
          </Text>
          <Select value={version} onValueChange={setVersion}>
            <Box
              asChild
              w="full"
              h={8}
              borderColor="bpim-border"
              bg="bpim-bg/20"
              fontSize="xs"
              color="bpim-text"
              _focus={{ ringColor: "blue-500" }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select version" />
              </SelectTrigger>
            </Box>
            <Box asChild borderColor="bpim-border" bg="bpim-bg">
              <SelectContent>
                {versionsNonDisabledCollection.map((v) => (
                  <Box asChild key={v.value} fontSize="xs">
                    <SelectItem value={v.value}>{v.label}</SelectItem>
                  </Box>
                ))}
              </SelectContent>
            </Box>
          </Select>
        </Flex>
      </Box>

      <Tabs value={tab} onValueChange={(v) => setTab(v as "rivals" | "global")}>
        <AppTabsGroup
          visual="flat"
          tabs={[
            { value: "rivals", label: t("songDetail.rivals.tabRivals") },
            { value: "global", label: t("songDetail.rivals.tabGlobal") },
          ]}
        />

        <Box asChild mt={4}>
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
        </Box>

        <Box asChild mt={4}>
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
        </Box>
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

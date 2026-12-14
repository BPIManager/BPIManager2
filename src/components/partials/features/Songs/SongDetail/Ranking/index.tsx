import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";
import type { ListImperativeAPI } from "react-window";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import { useUser } from "@/contexts/users/UserContext";
import { useRadar } from "@/hooks/stats/useRadar";
import { useSongRanking } from "@/hooks/songs/useSongRanking";
import SongRankingList from "@/components/ui/complex/list/song-ranking-list";
import { useTranslation } from "@/hooks/common/useTranslation";
import RivalComparisonModal from "@/components/partials/modal/RivalComparison";
import { RankingSelfRankCard, RankingVersionSelector } from "./ui";
import RankingTabSkeleton from "./skeleton";
import FetchErrorState from "@/components/partials/common/ErrorStates/FetchErrorState";
import Text from "@/components/ui/complex/typography/text";
import { Stack } from "@/components/ui/complex/layout/layout";

interface RankingTabProps {
  songId: number;
}

function RankingTab({ songId }: RankingTabProps) {
  const router = useRouter();
  const { t } = useTranslation();
  const version = (router.query.version as string) || latestVersion;

  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const listRef = useRef<ListImperativeAPI>(null);
  const hasScrolled = useRef(false);

  const { fbUser } = useUser();
  const { radar: viewerRadar } = useRadar(fbUser?.uid, [], [], version);
  const { data, isLoading, isError } = useSongRanking(songId, version);

  const selfEntry = data?.rankings.find((r) => r.isSelf);
  const selfExScore = selfEntry?.exScore;

  function handleVersionChange(v: string) {
    router.push({ query: { ...router.query, version: v } }, undefined, {
      shallow: true,
    });
  }

  function handleRowClick(userId: string) {
    setSelectedUserId(userId);
    setIsModalOpen(true);
  }

  useEffect(() => {
    hasScrolled.current = false;
  }, [songId, version]);

  useEffect(() => {
    if (!data || !listRef.current || hasScrolled.current) return;
    const selfIndex = data.rankings.findIndex((r) => r.isSelf);
    if (selfIndex < 0) return;
    hasScrolled.current = true;
    const timer = setTimeout(() => {
      listRef.current?.scrollToRow({ align: "center", index: selfIndex });
    }, 50);
    return () => clearTimeout(timer);
  }, [data, songId, version]);

  return (
    <Stack gap="lg" marginTop="md">
      <RankingVersionSelector
        version={version}
        onChange={handleVersionChange}
      />

      {isLoading ? (
        <RankingTabSkeleton />
      ) : isError ? (
        <FetchErrorState error={isError} className="min-h-64" />
      ) : !data ? null : (
        <>
          {data.selfRank > 0 && (
            <RankingSelfRankCard
              selfRank={data.selfRank}
              totalCount={data.totalCount}
            />
          )}

          {data.rankings.length === 0 ? (
            <Text paddingY="4xl" as="p" variant="muted" align="center">
              まだランキングデータがありません
            </Text>
          ) : (
            <SongRankingList
              entries={data.rankings}
              onSelect={handleRowClick}
              listRef={listRef}
              selfExScore={selfExScore}
              labels={{ privateUser: t("common.privateUser"), you: t("common.you"), viewing: t("songDetail.rivals.viewing"), compareTarget: t("songDetail.compareTarget") }}
            />
          )}
        </>
      )}

      <RivalComparisonModal
        rivalId={selectedUserId}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        viewerRadar={viewerRadar ?? {}}
        version={version}
      />
    </Stack>
  );
}

export default RankingTab;

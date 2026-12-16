import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";
import { List, type ListImperativeAPI } from "react-window";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import { useUser } from "@/contexts/users/UserContext";
import { useRadar } from "@/hooks/stats/useRadar";
import { useSongRanking } from "@/hooks/songs/useSongRanking";
import {
  RANKING_ROW_HEIGHT,
  SongRankingListRow,
  SongRankingTableHeader,
} from "@/components/partials/common/Songs/SongRankingListRow";
import RivalComparisonModal from "@/components/partials/modal/RivalComparison";
import { RankingSelfRankCard, RankingVersionSelector } from "./ui";
import RankingTabSkeleton from "./skeleton";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import EmptyState from "@/components/ui/complex/feedback/empty-state/empty-state";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

interface RankingTabProps {
  songId: number;
}

function RankingTab({ songId }: RankingTabProps) {
  const router = useRouter();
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
  const showDiff = selfExScore !== undefined;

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
    <Flex direction="col" gap={3} mt={2}>
      <RankingVersionSelector
        version={version}
        onChange={handleVersionChange}
      />

      {isLoading ? (
        <RankingTabSkeleton />
      ) : isError ? (
        <Box asChild minH={64}>
          <FetchErrorState error={isError} />
        </Box>
      ) : !data ? null : (
        <>
          {data.selfRank > 0 && (
            <RankingSelfRankCard
              selfRank={data.selfRank}
              totalCount={data.totalCount}
            />
          )}

          {data.rankings.length === 0 ? (
            <EmptyState
              size="compact"
              title={<>まだランキングデータがありません</>}
            />
          ) : (
            <Box
              w="full"
              overflow="hidden"
              rounded="md"
              border
              borderColor="bpim-border"
            >
              <SongRankingTableHeader showDiff={showDiff} />
              <Box asChild overscroll="contain">
                <List
                  listRef={listRef}
                  rowCount={data.rankings.length}
                  rowHeight={RANKING_ROW_HEIGHT}
                  rowComponent={SongRankingListRow}
                  rowProps={{
                    rankings: data.rankings,
                    selfExScore,
                    onNavigate: handleRowClick,
                  }}
                  style={{ height: "40svh" }}
                />
              </Box>
            </Box>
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
    </Flex>
  );
}

export default RankingTab;

import type { Ref } from "react";
import type { ListImperativeAPI } from "react-window";
import SongRankingList from "@/components/ui/complex/list/song-ranking-list";
import RankingSelfRankCard from "@/components/partials/common/Songs/RankingSelfRankCard";
import { useSongRankingLabels } from "@/hooks/songs/useSongRankingLabels";
import type { SongRankingEntry } from "@/types/users/ranking";
import { Stack } from "@/components/ui/complex/layout/layout";

interface RankingListProps {
  rankings: SongRankingEntry[];
  listRef: Ref<ListImperativeAPI>;
  onNavigate: (userId: string) => void;
  highlightUserId?: string;
  /** 全難易度スコア(BPI未計算)の場合に渡す。BPIの代わりにnotes基準の%を表示する */
  notes?: number;
}

export const RankingList = ({
  rankings,
  listRef,
  onNavigate,
  highlightUserId,
  notes,
}: RankingListProps) => {
  const labels = useSongRankingLabels();
  return (
    <SongRankingList
      entries={rankings}
      listRef={listRef}
      notes={notes}
      onSelect={onNavigate}
      highlightUserId={highlightUserId}
      labels={labels}
    />
  );
};

interface GlobalRankingViewProps extends RankingListProps {
  totalCount: number;
  displayRank: number;
  highlightedName?: string;
}

export const GlobalRankingView = ({
  totalCount,
  displayRank,
  highlightedName,
  ...listProps
}: GlobalRankingViewProps) => {
  return (
    <Stack gap="xl">
      {displayRank > 0 && (
        <RankingSelfRankCard rank={displayRank} totalCount={totalCount} name={highlightedName} />
      )}
      <RankingList {...listProps} />
    </Stack>
  );
};

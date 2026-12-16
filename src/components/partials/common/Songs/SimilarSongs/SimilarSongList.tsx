import { useCallback } from "react";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import { useInfiniteScroll } from "@/hooks/common/useInfiniteScroll";
import { useSimilarSongs } from "@/hooks/songs/useSimilarSongs";
import type { SimilarGroupKey, SimilarSongItem } from "@/types/songs/songInfo";
import SimilarSongsSkeleton from "./skeleton";
import SimilarSongsView from "./ui";
import Box from "@/components/ui/complex/layout/box/box";

interface SimilarSongListProps {
  songId: number;
  version: string;
  group: SimilarGroupKey;
  onOpen?: (song: SimilarSongItem) => void;
}

/** 1 つのまとまりの似ている曲。下まで送ると続きを読み足す */
function SimilarSongList({
  songId,
  version,
  group,
  onOpen,
}: SimilarSongListProps) {
  const { items, isLoading, isLoadingMore, isReachingEnd, isError, setSize } =
    useSimilarSongs(songId, version, group);
  const loadMore = useCallback(() => void setSize((n) => n + 1), [setSize]);
  const endRef = useInfiniteScroll({
    onIntersect: loadMore,
    isLoading: isLoadingMore,
    isReachingEnd,
  });

  if (isError && items.length === 0)
    return (
      <Box asChild minH={64}>
        <FetchErrorState error={isError} />
      </Box>
    );
  if (isLoading) return <SimilarSongsSkeleton />;
  return (
    <SimilarSongsView
      songs={items}
      isReachingEnd={isReachingEnd}
      endRef={endRef}
      onOpen={onOpen}
    />
  );
}

export default SimilarSongList;

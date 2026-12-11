import { useCallback } from "react";
import FetchErrorState from "@/components/partials/common/ErrorStates/FetchErrorState";
import { useInfiniteScroll } from "@/hooks/common/useInfiniteScroll";
import { useSimilarSongs } from "@/hooks/songs/useSimilarSongs";
import type { SimilarGroupKey, SimilarSongItem } from "@/types/songs/songInfo";
import SimilarSongsSkeleton from "./skeleton";
import SimilarSongsView from "./ui";

interface SimilarSongListProps {
  songId: number;
  version: string;
  group: SimilarGroupKey;
  onOpen?: (song: SimilarSongItem) => void;
}

/** 1 つのまとまりの似ている曲。下まで送ると続きを読み足す */
function SimilarSongList({ songId, version, group, onOpen }: SimilarSongListProps) {
  const { items, isLoading, isLoadingMore, isReachingEnd, isError, setSize } = useSimilarSongs(songId, version, group);
  const loadMore = useCallback(() => void setSize((n) => n + 1), [setSize]);
  const endRef = useInfiniteScroll({ onIntersect: loadMore, isLoading: isLoadingMore, isReachingEnd });

  if (isError && items.length === 0) return <FetchErrorState error={isError} className="min-h-64" />;
  if (isLoading) return <SimilarSongsSkeleton />;
  return <SimilarSongsView songs={items} isReachingEnd={isReachingEnd} endRef={endRef} onOpen={onOpen} />;
}

export default SimilarSongList;

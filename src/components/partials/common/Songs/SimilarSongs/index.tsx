import { useCallback } from "react";
import FetchErrorState from "@/components/partials/common/ErrorStates/FetchErrorState";
import { useInfiniteScroll } from "@/hooks/common/useInfiniteScroll";
import { useSimilarSongs } from "@/hooks/songs/useSimilarSongs";
import type { SimilarSongItem } from "@/types/songs/songInfo";
import SimilarSongsSkeleton from "./skeleton";
import SimilarSongsView from "./ui";

interface SimilarSongsProps {
  songId: number;
  version: string;
  /** 曲を押したとき。渡さなければ楽曲ページへ移る */
  onOpen?: (song: SimilarSongItem) => void;
}

/** 似ている曲の一覧。下まで送ると続きを読み足す */
function SimilarSongs({ songId, version, onOpen }: SimilarSongsProps) {
  const { items, isLoading, isLoadingMore, isReachingEnd, isError, setSize } = useSimilarSongs(songId, version);
  const loadMore = useCallback(() => void setSize((n) => n + 1), [setSize]);
  const endRef = useInfiniteScroll({ onIntersect: loadMore, isLoading: isLoadingMore, isReachingEnd });

  if (isError && items.length === 0) return <FetchErrorState error={isError} className="min-h-64" />;
  if (isLoading) return <SimilarSongsSkeleton />;
  return <SimilarSongsView songs={items} isReachingEnd={isReachingEnd} endRef={endRef} onOpen={onOpen} />;
}

export default SimilarSongs;

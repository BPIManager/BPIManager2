import { useMemo } from "react";
import { useListQuery } from "@/contexts/songs/ListQueryContext";
import type { SongWithScore } from "@/types/songs/score";
import { needsUnplayedSongs } from "@/utils/songs/playState";

interface ScoreSource<E> {
  songs: SongWithScore[] | undefined;
  error: E;
  isLoading: boolean;
  refresh: () => unknown;
}

/** 未プレイ曲も取得して一覧に加えるか。プレイ状態が「未プレイ」「すべて」（既定）のときだけ要る */
export function useIncludeUnplayed(): boolean {
  const { query, isReady } = useListQuery();
  return isReady && needsUnplayedSongs(query.isMyPlayed);
}

/**
 * プレイ済みと未プレイの取得結果を 1 つの一覧にまとめる。
 *
 * @param includeUnplayed - false の間、unplayed は読み込み・エラーも含めて無視する
 */
export function useScoreListSongs<E>(
  played: ScoreSource<E>,
  unplayed: ScoreSource<E>,
  includeUnplayed: boolean,
) {
  const songs = useMemo(
    () =>
      played.songs && includeUnplayed
        ? [...played.songs, ...(unplayed.songs ?? [])]
        : played.songs,
    [played.songs, unplayed.songs, includeUnplayed],
  );

  return {
    songs,
    isLoading: played.isLoading || (includeUnplayed && unplayed.isLoading),
    error: played.error ?? (includeUnplayed ? unplayed.error : undefined),
    refresh: () => {
      void played.refresh();
      if (includeUnplayed) void unplayed.refresh();
    },
  };
}

import useSWRInfinite from "swr/infinite";
import { User as FirebaseUser } from "firebase/auth";
import { API_V2_PREFIX } from "@/constants/logic/apiEndpoints";
import { authFetch } from "@/utils/common/fetch";
import { fetchSongPatternsPage } from "@/services/swr/songs/songPatterns";
import type { VoteType } from "@/types/db";
import type { PatternFocus, PatternsPage, SongPatternItem } from "@/types/songs/patterns";
import type { PatternFilter } from "@/types/songs/playOptions";

export function useSongPatterns(
  songId: number,
  fbUser: FirebaseUser | null,
  sortBy: "score" | "upvote" = "score",
  /** null は譜面ごとの既定（サーバーが defaultFocus で返す） */
  focus: PatternFocus | null = null,
  /** オプションで出る並びへの絞り込み。random は絞らない */
  filter: PatternFilter = "random",
) {
  const getKey = (
    _pageIndex: number,
    previousPageData: PatternsPage | null,
  ): [string, string | null] | null => {
    if (previousPageData && previousPageData.nextCursor === null) return null;
    const cursor = previousPageData?.nextCursor ?? 0;
    const url = `${API_V2_PREFIX}/songs/${songId}/patterns?cursor=${cursor}&sortBy=${sortBy}${focus === null ? "" : `&focus=${focus}`}${filter === "random" ? "" : `&option=${filter}`}`;
    // キャッシュキーにはFirebase Userオブジェクト全体でなくuidのみを使う
    return [url, fbUser?.uid ?? null];
  };

  const { data, isLoading, size, setSize, mutate } =
    useSWRInfinite<PatternsPage>(
      getKey,
      ([url]: [string, string | null]) => fetchSongPatternsPage(url, fbUser),
      { revalidateOnFocus: false, keepPreviousData: true },
    );

  const allItems: SongPatternItem[] = data?.flatMap((p) => p.items) ?? [];
  const focusOptions = data?.[0]?.focusOptions ?? [];
  const otherOptions = data?.[0]?.otherOptions ?? [];
  const defaultFocus = data?.[0]?.defaultFocus ?? "1";
  const lastPage = data?.[data.length - 1];
  const hasMore =
    lastPage !== undefined && lastPage.nextCursor !== null;
  const isLoadingMore = size > (data?.length ?? 0);

  async function vote(pattern: string, voteType: VoteType): Promise<void> {
    if (!fbUser) return;
    const res = await authFetch(
      `${API_V2_PREFIX}/songs/${songId}/patterns/${pattern}/vote`,
      "POST",
      fbUser,
      { voteType },
    );
    if (!res.ok) throw new Error("Failed to vote pattern");
    await mutate();
  }

  async function deleteVote(pattern: string): Promise<void> {
    if (!fbUser) return;
    const res = await authFetch(
      `${API_V2_PREFIX}/songs/${songId}/patterns/${pattern}/vote`,
      "DELETE",
      fbUser,
    );
    if (!res.ok) throw new Error("Failed to delete pattern vote");
    await mutate();
  }

  return {
    allItems,
    focusOptions,
    otherOptions,
    defaultFocus,
    isLoading,
    isLoadingMore,
    hasMore,
    loadMore: () => setSize(size + 1),
    vote,
    deleteVote,
  };
}

import { useState, useCallback, useEffect, useRef } from "react";
import useSWRMutation from "swr/mutation";
import { toast } from "sonner";
import { useTranslation } from "@/hooks/common/useTranslation";
import { useUser } from "@/contexts/users/UserContext";
import { API_V2_PREFIX } from "@/constants/logic/apiEndpoints";
import { usePlaySide } from "@/hooks/songs/usePlaySide";
import type { TicketFocus, TicketItem, TicketRecommendResult, TicketSide, TicketSortKey } from "@/types/tickets";
import { searchTickets, loadMoreTicketResults } from "@/services/swr/tickets";

export interface TicketCardState {
  result: TicketRecommendResult;
  sortKey: TicketSortKey;
  isLoadingMore: boolean;
  allItems: TicketRecommendResult["items"];
  hasMore: boolean;
  offset: number;
}

function parseTicketCsv(csv: string): TicketItem[] {
  const lines = csv.trim().split("\n").map((l) => l.trim()).filter(Boolean);
  const result: TicketItem[] = [];
  for (const line of lines) {
    const parts = line.split(",");
    if (parts.length < 2) continue;
    const ticketId = parts[0].trim();
    const expiresAt = parts[1].trim();
    if (!/^\d+$/.test(ticketId)) continue;
    result.push({ ticketId, expiresAt });
  }
  return result;
}

export function useTicketSearch() {
  const { user, fbUser } = useUser();
  const { t } = useTranslation();
  const [csvInput, setCsvInput] = useState("");
  const [side] = usePlaySide();
  const searchedSide = useRef<TicketSide | null>(null);
  // 検索のたびに進める。古い条件の結果が後から届いても、表示を上書きさせない
  const searchGen = useRef(0);
  const [focus, setFocus] = useState<TicketFocus>("auto");
  const [cardStates, setCardStates] = useState<Map<string, TicketCardState>>(new Map());
  const [orderedTicketIds, setOrderedTicketIds] = useState<string[]>([]);
  const [lastTickets, setLastTickets] = useState<TicketItem[]>([]);
  const [parseError, setParseError] = useState<string | null>(null);

  const key = user ? `${API_V2_PREFIX}/users/${user.userId}/tickets/recommend` : null;

  const { trigger, isMutating, error: swrError } = useSWRMutation(
    key,
    (
      url: string,
      { arg }: { arg: { ticketIds: TicketItem[]; side: TicketSide; focus: TicketFocus } },
    ) => searchTickets(url, fbUser!, arg.ticketIds, arg.side, arg.focus),
  );

  const applyResults = useCallback((results: TicketRecommendResult[]) => {
    const newStates = new Map<string, TicketCardState>();
    const ids: string[] = [];
    for (const result of results) {
      newStates.set(result.ticketId, {
        result,
        sortKey: "topRatio",
        isLoadingMore: false,
        allItems: result.items,
        hasMore: result.hasMore,
        offset: result.items.length,
      });
      ids.push(result.ticketId);
    }
    setCardStates(newStates);
    setOrderedTicketIds(ids);
  }, []);

  const runSearch = useCallback(
    async (tickets: TicketItem[], s: TicketSide, f: TicketFocus) => {
      const gen = ++searchGen.current;
      try {
        const results = await trigger({ ticketIds: tickets, side: s, focus: f });
        if (results && gen === searchGen.current) applyResults(results);
      } catch {
        // 失敗は swrError で表示する
      }
    },
    [trigger, applyResults],
  );

  const handleSearch = useCallback(async () => {
    const tickets = parseTicketCsv(csvInput);
    if (tickets.length === 0) {
      setParseError("有効なチケット番号が見つかりません。CSVフォーマットを確認してください。");
      return;
    }
    setParseError(null);
    setLastTickets(tickets);
    searchedSide.current = side;
    await runSearch(tickets, side, focus);
  }, [csvInput, side, focus, runSearch]);

  // サイドは譜面のドロワーからも切り替わるので、探したあとに変わったら同じチケットで探し直す
  useEffect(() => {
    if (searchedSide.current === null || searchedSide.current === side || lastTickets.length === 0) return;
    searchedSide.current = side;
    void runSearch(lastTickets, side, focus);
  }, [side, lastTickets, focus, runSearch]);

  const handleFocusChange = useCallback(
    async (next: TicketFocus) => {
      setFocus(next);
      if (lastTickets.length > 0) {
        await runSearch(lastTickets, side, next);
      }
    },
    [lastTickets, side, runSearch],
  );

  const handleLoadMore = useCallback(
    async (ticketId: string) => {
      if (!user || !fbUser) return;
      const state = cardStates.get(ticketId);
      if (!state) return;
      const gen = searchGen.current;

      setCardStates((prev) => {
        const next = new Map(prev);
        const s = next.get(ticketId);
        if (s) next.set(ticketId, { ...s, isLoadingMore: true });
        return next;
      });

      try {
        const params = new URLSearchParams({
          ticketId,
          expiresAt: state.result.expiresAt,
          offset: String(state.offset),
          side: state.result.side,
          focus: state.result.focus,
        });
        const data = await loadMoreTicketResults(
          `${API_V2_PREFIX}/users/${user.userId}/tickets/recommend?${params}`,
          fbUser,
        );
        // 読み込み中に探し直された場合、古い条件の続きは足さない
        if (gen !== searchGen.current) return;

        setCardStates((prev) => {
          const next = new Map(prev);
          const s = next.get(ticketId);
          if (!s) return next;
          next.set(ticketId, {
            ...s,
            allItems: [...s.allItems, ...data.items],
            hasMore: data.hasMore,
            offset: s.offset + data.items.length,
            isLoadingMore: false,
          });
          return next;
        });
      } catch {
        toast.error(t("tickets.loadMoreFailed"));
        setCardStates((prev) => {
          const next = new Map(prev);
          const s = next.get(ticketId);
          if (s) next.set(ticketId, { ...s, isLoadingMore: false });
          return next;
        });
      }
    },
    // t は毎レンダー新しい関数のため依存に含めない
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user, fbUser, cardStates],
  );

  const handleSortChange = useCallback((ticketId: string, sortKey: TicketSortKey) => {
    setCardStates((prev) => {
      const next = new Map(prev);
      const s = next.get(ticketId);
      if (s) next.set(ticketId, { ...s, sortKey });
      return next;
    });
  }, []);

  const error = parseError ?? (swrError instanceof Error ? swrError.message : null);

  return {
    csvInput,
    setCsvInput,
    focus,
    handleFocusChange,
    isLoading: isMutating,
    error,
    cardStates,
    orderedTicketIds,
    handleSearch,
    handleLoadMore,
    handleSortChange,
  };
}

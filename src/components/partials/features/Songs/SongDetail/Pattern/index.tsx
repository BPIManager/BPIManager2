import { useCallback, useMemo, useRef, useState } from "react";
import useSWR from "swr";
import { List, type ListImperativeAPI } from "react-window";
import PlaySideToggle from "@/components/partials/common/Charts/PlaySideToggle";
import SongChartDrawer from "@/components/partials/common/Songs/SongChartDrawer";
import { useUser } from "@/contexts/users/UserContext";
import { usePlaySide } from "@/hooks/songs/usePlaySide";
import { useSongPatterns } from "@/hooks/songs/useSongPatterns";
import { API_PREFIX } from "@/constants/logic/apiEndpoints";
import { ELEMENT_LABELS, type ElementId } from "@bpim/chart-detect";
import type { ChartTarget } from "@/types/songs/chartTarget";
import type { SongListItem } from "@/types/songs/songInfo";
import type { PatternFocus } from "@/types/songs/patterns";
import type { PatternFilter } from "@/types/songs/playOptions";
import { isTicket, patternOf } from "@/utils/songs/laneLayout";
import {
  FocusTabs,
  OptionFilterTabs,
  PATTERN_ROW_HEIGHT,
  PatternListRow,
  PatternSearchBar,
  PatternTableHeader,
  type PatternRowProps,
  type PatternSearchResult,
} from "./ui";
import PatternTabSkeleton from "./skeleton";
import DashCard from "@/components/ui/complex/dash-card";
import Notice from "@/components/ui/complex/notice";

interface PatternTabProps {
  songId: number;
  song: Pick<SongListItem, "title" | "difficulty" | "textage">;
  /** オプションで出る並びへの絞り込み。渡さなければこのタブの中で持つ */
  filter?: PatternFilter;
  onFilterChange?: (f: PatternFilter) => void;
}

interface PatternSearchResponse {
  score: number;
  rank: number;
  topRatio: number;
  total: number;
}

const WHOLE_CHART = "全体";

/** @param pattern 1P の並び。7 桁でないときは探さない */
function usePatternSearch(songId: number, pattern: string, focus: PatternFocus): PatternSearchResult {
  const isValid = pattern.length === 7 && /^\d{7}$/.test(pattern);

  const { data, isLoading } = useSWR<PatternSearchResponse | null>(
    isValid
      ? `${API_PREFIX}/songs/${songId}/patterns/search?q=${pattern}&focus=${focus}`
      : null,
    async (url: string) => {
      const res = await fetch(url);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to search pattern");
      return res.json();
    },
    { revalidateOnFocus: false },
  );

  return useMemo(() => {
    if (!isValid || isLoading || !data) return { topRatio: null, rank: null, total: null };
    return { topRatio: data.topRatio, rank: data.rank, total: data.total };
  }, [isValid, isLoading, data]);
}

function PatternTab({ songId, song, filter: filterProp, onFilterChange }: PatternTabProps) {
  const { fbUser } = useUser();
  const isLoggedIn = !!fbUser?.uid;
  const [side] = usePlaySide();

  const [sortBy, setSortBy] = useState<"score" | "upvote">("score");
  const [ownFilter, setOwnFilter] = useState<PatternFilter>("random");
  const filter = filterProp ?? ownFilter;
  const setFilter = onFilterChange ?? setOwnFilter;
  // 選ぶまでは譜面ごとの既定（いちばん強い要素が抜けていればその要素、そうでなければ全体）
  const [picked, setFocus] = useState<PatternFocus | null>(null);
  // 閉じる動きの間も中身を残すため、開いているかは別に持つ
  const [chart, setChart] = useState<ChartTarget | null>(null);
  const [isChartOpen, setIsChartOpen] = useState(false);

  const { allItems, focusOptions, otherOptions, defaultFocus, isLoading, hasMore, loadMore, vote, deleteVote } =
    useSongPatterns(songId, fbUser ?? null, sortBy, picked, filter);
  const focus: PatternFocus = picked ?? defaultFocus;

  const [ticketInput, setTicketInput] = useState("");
  const searchResult = usePatternSearch(songId, patternOf(ticketInput, side), focus);
  const focusChoices = [
    ...focusOptions.map((o) => ({ value: String(o.slot) as PatternFocus, label: ELEMENT_LABELS[o.element] })),
    { value: "0" as const, label: WHOLE_CHART },
  ];
  // 譜面を開いたときに枠で囲む要素（全体のときは譜面の主な要素のまま）
  const focusElement: ElementId | undefined =
    focusOptions.find((o) => String(o.slot) === focus)?.element ?? (focus in ELEMENT_LABELS ? (focus as ElementId) : undefined);
  const focusLabel = focusElement ? ELEMENT_LABELS[focusElement] : WHOLE_CHART;

  const listRef = useRef<ListImperativeAPI>(null);

  const openChart = useCallback(
    (pattern: string) => {
      if (!song.textage) return;
      setChart({ songId, title: song.title, difficulty: song.difficulty, textage: song.textage, element: focusElement, pattern });
      setIsChartOpen(true);
    },
    [songId, song, focusElement],
  );
  const canOpen = !!song.textage;

  const rowProps = useMemo<PatternRowProps>(
    () => ({
      items: allItems,
      side,
      onOpenChart: canOpen ? openChart : undefined,
      onVote: vote,
      onDeleteVote: deleteVote,
      isLoggedIn,
      hasMore,
      onLoadMore: loadMore,
    }),
    [allItems, side, canOpen, openChart, vote, deleteVote, isLoggedIn, hasMore, loadMore],
  );

  const handleInputChange = useCallback((v: string) => setTicketInput(v), []);

  if (isLoading) return <PatternTabSkeleton />;

  return (
    <div className="flex flex-col gap-3 mt-3">
      <Notice tone="info" icon={null} className="px-3 py-2.5">
        <p>
        RANDOM で出うる 5040 通りの配置を、押しやすさで順位づけしています。上位 % は、普通の RANDOM でその配置以上を引く確率です。
        <span className="font-bold">本機能はベータ版のため、正確ではない可能性があります。</span>
        </p>
      </Notice>

      <DashCard as="section" className="flex flex-col gap-3 p-4">
        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-bold text-bpim-text">オプション</h3>
          <OptionFilterTabs value={filter} onChange={setFilter} />
        </div>
        {focusOptions.length > 0 && (
          <div className="flex flex-col gap-2">
            <h3 className="text-sm font-bold text-bpim-text">重視する要素</h3>
            <FocusTabs value={focus} choices={focusChoices} others={otherOptions} onChange={setFocus} />
          </div>
        )}
        <PatternSearchBar
          value={ticketInput}
          onChange={handleInputChange}
          result={searchResult}
          onOpenChart={canOpen && isTicket(ticketInput) ? () => openChart(patternOf(ticketInput, side)) : undefined}
          actions={<PlaySideToggle className="ml-auto" />}
        />
      </DashCard>

      {allItems.length > 0 ? (
        <div className="w-full overflow-hidden rounded-md border border-bpim-border">
          <div className="flex items-center gap-1 px-3 py-1.5 bg-bpim-surface-2 border-b border-bpim-border">
            <span className="text-2xs text-bpim-muted mr-1">並び替え:</span>
            {(["score", "upvote"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setSortBy(s)}
                className={`text-2xs px-2 py-0.5 rounded border transition-colors ${
                  sortBy === s
                    ? "border-bpim-text text-bpim-text"
                    : "border-bpim-border text-bpim-muted hover:text-bpim-text hover:border-bpim-text"
                }`}
              >
                {s === "score" ? "順位" : "高評価数"}
              </button>
            ))}
          </div>
          <PatternTableHeader focusLabel={focusLabel} />
          <List
            listRef={listRef}
            rowCount={allItems.length + (hasMore ? 1 : 0)}
            rowHeight={PATTERN_ROW_HEIGHT}
            rowComponent={PatternListRow}
            rowProps={rowProps}
            style={{ height: "40svh" }}
            className="overscroll-contain custom-scrollbar"
          />
        </div>
      ) : (
        <p className="py-12 text-center text-sm text-bpim-muted">
          データがありません
        </p>
      )}

      {!isLoggedIn && allItems.length > 0 && (
        <p className="text-center text-xs text-bpim-muted">
          投票するにはログインが必要です
        </p>
      )}
      <SongChartDrawer target={chart} open={isChartOpen} onOpenChange={setIsChartOpen} />
    </div>
  );
}

export default PatternTab;

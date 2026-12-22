import ToggleChip from "@/components/ui/complex/form/toggle-chip/toggle-chip";
import { useCallback, useMemo, useRef, useState } from "react";
import useSWR from "swr";
import { useTranslation } from "@/hooks/common/useTranslation";
import { List, type ListImperativeAPI } from "react-window";
import PlaySideToggle from "@/components/partials/common/Charts/PlaySideToggle";
import PlayOptionsCard from "@/components/partials/common/Songs/PlayOptionsCard";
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
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Notice from "@/components/ui/complex/feedback/notice/notice";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

interface PatternTabProps {
  songId: number;
  song: Pick<SongListItem, "title" | "difficulty" | "textage">;
  /** オプションで出る並びへの絞り込み。渡さなければこのタブの中で持つ */
  filter?: PatternFilter;
  onFilterChange?: (f: PatternFilter) => void;
  /** 推奨オプションを一番上に出す。同じ画面の別の場所に出しているときは渡さない */
  withPlayOptions?: boolean;
}

interface PatternSearchResponse {
  score: number;
  rank: number;
  topRatio: number;
  total: number;
}

/** @param pattern 1P の並び。7 桁でないときは探さない */
function usePatternSearch(
  songId: number,
  pattern: string,
  focus: PatternFocus,
): PatternSearchResult {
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
    if (!isValid || isLoading || !data)
      return { topRatio: null, rank: null, total: null };
    return { topRatio: data.topRatio, rank: data.rank, total: data.total };
  }, [isValid, isLoading, data]);
}

function PatternTab({
  songId,
  song,
  filter: filterProp,
  onFilterChange,
  withPlayOptions = false,
}: PatternTabProps) {
  const { t } = useTranslation();
  const { fbUser } = useUser();
  const isLoggedIn = !!fbUser?.uid;
  const [side] = usePlaySide();

  const [sortBy, setSortBy] = useState<"score" | "upvote">("score");
  const [ownFilter, setOwnFilter] = useState<PatternFilter>("random");
  const filter = filterProp ?? ownFilter;
  const setFilter = onFilterChange ?? setOwnFilter;
  // 選ぶまでは譜面ごとの既定（いちばん強い要素が抜けていればその要素、そうでなければ全体）
  const [focus, setFocus] = useState<PatternFocus>("0");
  // 閉じる動きの間も中身を残すため、開いているかは別に持つ
  const [chart, setChart] = useState<ChartTarget | null>(null);
  const [isChartOpen, setIsChartOpen] = useState(false);

  const {
    allItems,
    focusOptions,
    otherOptions,
    isLoading,
    hasMore,
    loadMore,
    vote,
    deleteVote,
  } = useSongPatterns(songId, fbUser ?? null, sortBy, focus, filter);

  const [ticketInput, setTicketInput] = useState("");
  const searchResult = usePatternSearch(
    songId,
    patternOf(ticketInput, side),
    focus,
  );
  const focusChoices = [
    { value: "0" as const, label: t("songDetail.pattern.whole") },
    ...focusOptions.map((o) => ({
      value: String(o.slot) as PatternFocus,
      label: ELEMENT_LABELS[o.element],
    })),
  ];
  // 譜面を開いたときに枠で囲む要素（全体のときは譜面の主な要素のまま）
  const focusElement: ElementId | undefined =
    focusOptions.find((o) => String(o.slot) === focus)?.element ??
    (focus in ELEMENT_LABELS ? (focus as ElementId) : undefined);
  const focusLabel = focusElement
    ? ELEMENT_LABELS[focusElement]
    : t("songDetail.pattern.whole");

  const listRef = useRef<ListImperativeAPI>(null);

  const openChart = useCallback(
    (pattern: string) => {
      if (!song.textage) return;
      setChart({
        songId,
        title: song.title,
        difficulty: song.difficulty,
        textage: song.textage,
        element: focusElement,
        pattern,
      });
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
    [
      allItems,
      side,
      canOpen,
      openChart,
      vote,
      deleteVote,
      isLoggedIn,
      hasMore,
      loadMore,
    ],
  );

  const handleInputChange = useCallback((v: string) => setTicketInput(v), []);

  const optionsCard = withPlayOptions && (
    <PlayOptionsCard songId={songId} song={song} onSelectFilter={setFilter} />
  );
  if (isLoading)
    return (
      <Flex direction="col" gap={3}>
        {optionsCard}
        <PatternTabSkeleton />
      </Flex>
    );

  return (
    <Flex direction="col" gap={3}>
      {optionsCard}
      <Box asChild padX="md" padY="sm">
        <Notice tone="info" icon={null}>
          <p>
            {t("songDetail.pattern.notice")}
            <Text textStyle="strong">{t("songDetail.pattern.beta")}</Text>
          </p>
        </Notice>
      </Box>

      <Flex asChild direction="col" gap={3}>
        <DashCard padding="md" as="section">
          <Flex direction="col" gap={2}>
            <Text as="h3" textStyle="heading" tone="default">
              {t("songDetail.pattern.option")}
            </Text>
            <OptionFilterTabs value={filter} onChange={setFilter} />
          </Flex>
          {focusOptions.length > 0 && (
            <Flex direction="col" gap={2}>
              <Text as="h3" textStyle="heading" tone="default">
                {t("songDetail.pattern.focus")}
              </Text>
              <FocusTabs
                value={focus}
                choices={focusChoices}
                others={otherOptions}
                onChange={setFocus}
              />
            </Flex>
          )}
          <PatternSearchBar
            value={ticketInput}
            onChange={handleInputChange}
            result={searchResult}
            onOpenChart={
              canOpen && isTicket(ticketInput)
                ? () => openChart(patternOf(ticketInput, side))
                : undefined
            }
            actions={
              !withPlayOptions && (
                <Box asChild ml="auto">
                  <PlaySideToggle />
                </Box>
              )
            }
          />
        </DashCard>
      </Flex>

      {allItems.length > 0 ? (
        <Surface variant="outline" w="full" overflow="hidden">
          <Surface
            variant="listHeader"
            display="flex"
            align="center"
            gap={1}
            padX="md"
            padY="sm"
          >
            <Text textStyle="caption" tone="muted" mr={1}>
              {t("songDetail.pattern.sortLabel")}
            </Text>
            {(["score", "upvote"] as const).map((s) => (
              <ToggleChip
                key={s}
                appearance="outline"
                pressed={sortBy === s}
                onClick={() => setSortBy(s)}
              >
                {s === "score"
                  ? t("songDetail.pattern.sortScore")
                  : t("songDetail.pattern.sortUpvote")}
              </ToggleChip>
            ))}
          </Surface>
          <PatternTableHeader focusLabel={focusLabel} />
          <Box asChild overscroll="contain">
            <List
              listRef={listRef}
              rowCount={allItems.length + (hasMore ? 1 : 0)}
              rowHeight={PATTERN_ROW_HEIGHT}
              rowComponent={PatternListRow}
              rowProps={rowProps}
              style={{ height: "40svh" }}
            />
          </Box>
        </Surface>
      ) : (
        <Text
          as="p"
          padY="3xl"
          textAlign="center"
          textStyle="lead"
          tone="muted"
        >
          {t("songDetail.pattern.noData")}
        </Text>
      )}

      {!isLoggedIn && allItems.length > 0 && (
        <Text as="p" textAlign="center" textStyle="body" tone="muted">
          {t("songDetail.pattern.loginToVote")}
        </Text>
      )}
      <SongChartDrawer
        target={chart}
        open={isChartOpen}
        onOpenChange={setIsChartOpen}
      />
    </Flex>
  );
}

export default PatternTab;

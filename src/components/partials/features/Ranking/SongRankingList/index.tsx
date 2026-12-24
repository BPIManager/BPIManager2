"use client";

import { useState, useMemo, useCallback, useRef, memo } from "react";
import { List } from "react-window";
import type { RowComponentProps } from "react-window";
import { useUserSongRankings } from "@/hooks/stats/useUserSongRankings";
import { useUser } from "@/contexts/users/UserContext";
import { Skeleton } from "@/components/ui/skeleton";
import { FilterSelect } from "@/components/partials/common/ListControls/FilterControls";
import DifficultyChip from "@/components/ui/complex/iidx/difficulty-chip/difficulty-chip";
import type { SongRankEntry } from "@/types/users/ranking";
import type { AllDifficulties } from "@/types/songs/allSongs";
import type { SongWithScore } from "@/types/songs/score";
import SongDetailView from "@/components/partials/modal/SongDetail";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import { ALL_LEVELS } from "@/constants/iidx/songLevels";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { TranslationKey } from "@/lib/i18n/translations";
import SearchField from "@/components/ui/complex/form/search-field/search-field";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

type SortKey =
  | "pct_asc"
  | "pct_desc"
  | "rank_asc"
  | "rank_desc"
  | "title"
  | "updated";

const ITEM_SIZE = 68;
/** この割合（%）より上の順位を目立たせる */
const TOP_PCT = 5;

const SORT_OPTIONS: { value: SortKey; labelKey: TranslationKey }[] = [
  { value: "pct_asc", labelKey: "songRankingList.sort.pctAsc" },
  { value: "pct_desc", labelKey: "songRankingList.sort.pctDesc" },
  { value: "rank_asc", labelKey: "songRankingList.sort.rankAsc" },
  { value: "rank_desc", labelKey: "songRankingList.sort.rankDesc" },
  { value: "title", labelKey: "songRankingList.sort.title" },
  { value: "updated", labelKey: "songRankingList.sort.updated" },
];

function pct(entry: SongRankEntry): number {
  return entry.totalPlayers > 0 ? (entry.rank / entry.totalPlayers) * 100 : 100;
}

function sortSongs(songs: SongRankEntry[], sort: SortKey): SongRankEntry[] {
  const copy = [...songs];
  switch (sort) {
    case "pct_asc":
      return copy.sort((a, b) => pct(a) - pct(b));
    case "pct_desc":
      return copy.sort((a, b) => pct(b) - pct(a));
    case "rank_asc":
      return copy.sort((a, b) => a.rank - b.rank);
    case "rank_desc":
      return copy.sort((a, b) => b.rank - a.rank);
    case "title":
      return copy.sort((a, b) => a.title.localeCompare(b.title, "ja"));
    case "updated":
      return copy.sort(
        (a, b) =>
          new Date(b.lastPlayed).getTime() - new Date(a.lastPlayed).getTime(),
      );
  }
}

function toAllSongWithScore(entry: SongRankEntry): SongWithScore {
  return {
    songId: entry.songId,
    title: entry.title,
    notes: entry.notes,
    bpm: entry.bpm,
    difficulty: entry.difficulty as AllDifficulties,
    difficultyLevel: entry.difficultyLevel,
    releasedVersion: entry.releasedVersion
      ? Number(entry.releasedVersion)
      : null,
    logId: entry.logId,
    exScore: entry.exScore,
    clearState: entry.clearState,
    missCount: entry.missCount,
    scoreAt: entry.lastPlayed,
    kaidenAvg: null,
    wrScore: null,
    // BPI算出対象外の楽曲(☆10以下等)ではキー自体を省略する(hasBpiDataの判定に使われるため)
    ...((entry.difficultyLevel === 11 || entry.difficultyLevel === 12) && {
      bpi: entry.bpi,
    }),
  };
}

interface SongRankRowProps {
  entry: SongRankEntry;
  onClick: (entry: SongRankEntry) => void;
}

const SongRankRowComponent = ({ entry, onClick }: SongRankRowProps) => {
  const { tFormat } = useTranslation();
  const p = pct(entry);

  return (
    <Box
      as="button"
      type="button"
      w="full"
      textAlign="left"
      onClick={() => onClick(entry)}
    >
      <Surface
        display="flex"
        variant="plain"
        padding="sm"
        interactive
        align="center"
        gap={3}
      >
        <Flex direction="col" gap={1} minW={0} flex={1}>
          <Text truncate textStyle="heading" tone="default">
            {entry.title}
          </Text>
          <Flex align="center" gap={1.5}>
            <DifficultyChip difficulty={entry.difficulty} shape="level">
              {entry.difficultyLevel}
            </DifficultyChip>
            <Text textStyle="bodyStrong" tone="muted">
              {entry.difficulty.charAt(0)}
            </Text>
          </Flex>
        </Flex>
        <Flex direction="col" align="end" shrink={0} whitespace="nowrap">
          <Text
            textStyle="title"
            numeric
            tone={p <= TOP_PCT ? "primary" : "default"}
          >
            {tFormat("songRankingList.topPct", { pct: p.toFixed(1) })}
          </Text>
          <Text textStyle="caption" numeric tone="muted">
            {tFormat("songRankingList.rankValue", { rank: entry.rank })}{" "}
            {tFormat("songRankingList.ofTotal", { total: entry.totalPlayers })}
          </Text>
        </Flex>
      </Surface>
    </Box>
  );
};

const SongRankRow = memo(SongRankRowComponent);

interface RowData {
  entries: SongRankEntry[];
  onRowClick: (entry: SongRankEntry) => void;
}

const VirtualRow = ({
  index,
  style,
  ariaAttributes,
  entries,
  onRowClick,
}: RowComponentProps<RowData>) => {
  const entry = entries[index];
  return (
    <div
      style={{
        ...style,
        paddingTop: 3,
        paddingBottom: 3,
      }}
      {...ariaAttributes}
    >
      <SongRankRow entry={entry} onClick={onRowClick} />
    </div>
  );
};

interface SongRankingListProps {
  version: string;
}

const SongRankingList = ({ version }: SongRankingListProps) => {
  const { t } = useTranslation();
  const { fbUser } = useUser();
  const { data, isLoading, isError, refresh } = useUserSongRankings(version);
  const [sort, setSort] = useState<SortKey>("pct_asc");
  const [levelFilter, setLevelFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [selectedSong, setSelectedSong] = useState<SongWithScore | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value);
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      setDebouncedQuery(value);
    }, 300);
  }, []);

  const handleRowClick = useCallback((entry: SongRankEntry) => {
    setSelectedSong(toAllSongWithScore(entry));
    setIsModalOpen(true);
  }, []);

  const filtered = useMemo(() => {
    if (!data) return [];
    let songs = data.songs;

    if (levelFilter !== "all") {
      const level = Number(levelFilter);
      songs = songs.filter((s) => s.difficultyLevel === level);
    }

    const q = debouncedQuery.trim().toLowerCase();
    if (q) {
      songs = songs.filter((s) => s.title.toLowerCase().includes(q));
    }

    return sortSongs(songs, sort);
  }, [data, sort, levelFilter, debouncedQuery]);

  const rowProps: RowData = useMemo(
    () => ({ entries: filtered, onRowClick: handleRowClick }),
    [filtered, handleRowClick],
  );

  if (isLoading) {
    return (
      <Flex direction="col" gap={1.5}>
        {Array.from({ length: 10 }).map((_, i) => (
          <Box asChild key={i} h={12} w="full">
            <Skeleton shape="control" />
          </Box>
        ))}
      </Flex>
    );
  }

  if (isError) return <FetchErrorState error={isError} />;

  if (!data) return null;

  return (
    <>
      <Flex direction="col" gap={3}>
        <Flex gap={2}>
          <Box flex={1} minW={0}>
            <FilterSelect
              label={t("filter.label.sort")}
              value={sort}
              onValueChange={(v) => setSort(v as SortKey)}
              options={SORT_OPTIONS.map((o) => ({
                value: o.value,
                label: t(o.labelKey),
              }))}
            />
          </Box>
          <Box w={24} shrink={0}>
            <FilterSelect
              label={t("filter.label.level")}
              value={levelFilter}
              onValueChange={setLevelFilter}
              options={[
                { value: "all", label: t("common.all") },
                ...ALL_LEVELS.map((lv) => ({
                  value: String(lv),
                  label: `☆${lv}`,
                })),
              ]}
            />
          </Box>
        </Flex>
        <SearchField
          value={searchQuery}
          onChange={handleSearchChange}
          label={t("songRankingList.searchPlaceholder")}
        />

        {filtered.length === 0 ? (
          <Flex
            align="center"
            justify="center"
            textStyle="lead"
            tone="muted"
            style={{ height: "calc(100svh - 440px)", minHeight: "300px" }}
          >
            {debouncedQuery || levelFilter !== "all"
              ? t("songRankingList.noMatch")
              : t("songRankingList.noData")}
          </Flex>
        ) : (
          <List
            rowComponent={VirtualRow}
            rowCount={filtered.length}
            rowHeight={ITEM_SIZE}
            rowProps={rowProps}
            defaultHeight={500}
            overscanCount={5}
            style={{ height: "calc(100svh - 440px)", minHeight: "300px" }}
          />
        )}
      </Flex>

      <SongDetailView
        song={selectedSong}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        userId={fbUser?.uid}
        version={version}
        songDomain="allSongs"
        onSaved={() => refresh()}
      />
    </>
  );
};

export default SongRankingList;

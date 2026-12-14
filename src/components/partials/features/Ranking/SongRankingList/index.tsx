"use client";

import { useState, useMemo, useCallback, useRef, memo } from "react";
import { List } from "react-window";
import type { RowComponentProps } from "react-window";
import { useUserSongRankings } from "@/hooks/stats/useUserSongRankings";
import { useUser } from "@/contexts/users/UserContext";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { SongRankEntry } from "@/types/users/ranking";
import type { AllDifficulties } from "@/types/songs/allSongs";
import type { SongWithScore } from "@/types/songs/score";
import SongDetailView from "@/components/partials/modal/SongDetail";
import FetchErrorState from "@/components/partials/common/ErrorStates/FetchErrorState";
import { ALL_LEVELS } from "@/constants/iidx/songLevels";
import { Search } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { TranslationKey } from "@/lib/i18n/translations";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";

type SortKey =
  "pct_asc" | "pct_desc" | "rank_asc" | "rank_desc" | "title" | "updated";

const ITEM_SIZE = 58;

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

function getPctColor(p: number): { text: string; border: string; bg: string } {
  if (p <= 5) return { text: "#facc15", border: "#facc15", bg: "#facc1522" }; // gold
  if (p <= 15) return { text: "#60a5fa", border: "#60a5fa", bg: "#60a5fa22" }; // blue
  if (p <= 35) return { text: "#4ade80", border: "#4ade80", bg: "#4ade8022" }; // green
  if (p <= 60) return { text: "#94a3b8", border: "#94a3b8", bg: "#94a3b822" }; // slate
  return { text: "#f87171", border: "#f87171", bg: "#f8717122" }; // red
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
  const pctColor = getPctColor(p);

  return (
    <Button
      type="button"
      textAlign="left"
      onClick={() => onClick(entry)}
      fullWidth
    >
      <Inline
        background="surface-2-soft"
        hoverBackground="overlay-muted"
        transition="colors"
        gap="lg"
        align="center"
        radius="lg"
        border="default"
        paddingX="lg"
        paddingY="comfortable"
      >
        <div className="min-w-0 flex-1">
          <Text variant="strong-small" display="block" truncate>
            {entry.title}
          </Text>
          <Text variant="caption">
            ☆{entry.difficultyLevel} {entry.difficulty}
          </Text>
        </div>

        <Inline gap="md" align="center" noShrink>
          <Text wrap="nowrap" variant="caption">
            <b className="text-bpim-text">
              {tFormat("songRankingList.rankValue", { rank: entry.rank })}
            </b>{" "}
            {tFormat("songRankingList.ofTotal", { total: entry.totalPlayers })}
          </Text>
          <Inline asChild inline align="center" justify="center">
            <div
              className="min-w-15 rounded-sm border px-2 py-0.5 font-mono text-xs font-bold"
              style={{
                borderColor: pctColor.border,
                backgroundColor: pctColor.bg,
                color: pctColor.text,
              }}
            >
              {tFormat("songRankingList.topPct", { pct: p.toFixed(1) })}
            </div>
          </Inline>
        </Inline>
      </Inline>
    </Button>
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

  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setSearchQuery(value);
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
      debounceTimer.current = setTimeout(() => {
        setDebouncedQuery(value);
      }, 300);
    },
    [],
  );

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
      <Stack gap="sm" marginTop="md">
        {Array.from({ length: 10 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full rounded-lg" />
        ))}
      </Stack>
    );
  }

  if (isError) return <FetchErrorState error={isError} />;

  if (!data) return null;

  return (
    <>
      <Stack gap="lg">
        <Inline gap="md" align="stretch">
          <Stack style={{ minWidth: 90 }} gap="xs">
            <Text
              as="label"
              variant="inherit"
              size="10px"
              weight="bold"
              tracking="widest"
              color="muted"
              transform="uppercase"
            >
              Level
            </Text>
            <Select value={levelFilter} onValueChange={setLevelFilter}>
              <SelectTrigger className="h-9 border-bpim-border bg-bpim-bg text-bpim-text focus:ring-blue-500">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-bpim-border bg-bpim-bg text-bpim-text">
                <SelectItem value="all">{t("common.all")}</SelectItem>
                {ALL_LEVELS.map((lv) => (
                  <SelectItem key={lv} value={String(lv)}>
                    ☆{lv}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Stack>

          <Stack gap="xs" grow>
            <Text
              as="label"
              variant="inherit"
              size="10px"
              weight="bold"
              tracking="widest"
              color="muted"
              transform="uppercase"
            >
              Sort
            </Text>
            <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
              <SelectTrigger className="w-full h-9 border-bpim-border bg-bpim-bg text-bpim-text focus:ring-blue-500">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-bpim-border bg-bpim-bg text-bpim-text">
                {SORT_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {t(o.labelKey)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Stack>

          <Stack gap="xs" grow>
            <Text
              as="label"
              variant="inherit"
              size="10px"
              weight="bold"
              tracking="widest"
              color="muted"
              transform="uppercase"
            >
              Search
            </Text>
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-bpim-muted pointer-events-none" />
              <Input
                value={searchQuery}
                onChange={handleSearchChange}
                placeholder={t("songRankingList.searchPlaceholder")}
                className="h-9 pl-8 border-bpim-border bg-bpim-bg text-bpim-text placeholder:text-bpim-muted focus-visible:ring-blue-500"
              />
            </div>
          </Stack>
        </Inline>

        <Inline gap="lg" align="center" paddingX="lg" paddingY="xs">
          <div className="min-w-0 flex-1">
            <Text variant="eyebrow">{t("songRankingList.colTitle")}</Text>
          </div>
          <Inline gap="md" align="center" noShrink>
            <Text wrap="nowrap" variant="eyebrow">
              {t("songRankingList.colRank")}
            </Text>
            <Inline asChild inline align="center" justify="center">
              <Text minWidth="15" variant="eyebrow">
                {t("songRankingList.colPct")}
              </Text>
            </Inline>
          </Inline>
        </Inline>

        {filtered.length === 0 ? (
          <Inline asChild align="center" justify="center">
            <Text
              style={{ height: "calc(100svh - 440px)", minHeight: "300px" }}
              as="div"
              variant="muted"
            >
              {debouncedQuery || levelFilter !== "all"
                ? t("songRankingList.noMatch")
                : t("songRankingList.noData")}
            </Text>
          </Inline>
        ) : (
          <List
            rowComponent={VirtualRow}
            rowCount={filtered.length}
            rowHeight={ITEM_SIZE}
            rowProps={rowProps}
            defaultHeight={500}
            overscanCount={5}
            className="rounded-xl border border-bpim-border"
            style={{ height: "calc(100svh - 440px)", minHeight: "300px" }}
          />
        )}
      </Stack>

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

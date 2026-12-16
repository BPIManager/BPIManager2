"use client";

import { useState, useMemo, useCallback, useRef, memo } from "react";
import { List } from "react-window";
import type { RowComponentProps } from "react-window";
import { useUserSongRankings } from "@/hooks/stats/useUserSongRankings";
import { useUser } from "@/contexts/users/UserContext";
import { Skeleton } from "@/components/ui/skeleton";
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
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import { ALL_LEVELS } from "@/constants/iidx/songLevels";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { TranslationKey } from "@/lib/i18n/translations";
import SearchField from "@/components/ui/complex/form/search-field/search-field";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

type SortKey =
  | "pct_asc"
  | "pct_desc"
  | "rank_asc"
  | "rank_desc"
  | "title"
  | "updated";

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
    <Box
      as="button"
      type="button"
      w="full"
      textAlign="left"
      onClick={() => onClick(entry)}
    >
      <Flex
        align="center"
        gap={3}
        rounded="lg"
        border
        borderColor="bpim-border"
        bg="bpim-surface-2/40"
        px={3}
        py={2.5}
        transition="colors"
        _hover={{ bg: "bpim-overlay/50" }}
      >
        <Box minW={0} flex={1}>
          <Text
            display="block"
            truncate
            fontSize="xs"
            fontWeight="bold"
            color="bpim-text"
          >
            {entry.title}
          </Text>
          <Text fontSize="2xs" color="bpim-muted">
            ☆{entry.difficultyLevel} {entry.difficulty}
          </Text>
        </Box>

        <Flex shrink={0} align="center" gap={2}>
          <Text fontSize="2xs" color="bpim-muted" whitespace="nowrap">
            <Text as="b" color="bpim-text">
              {tFormat("songRankingList.rankValue", { rank: entry.rank })}
            </Text>{" "}
            {tFormat("songRankingList.ofTotal", { total: entry.totalPlayers })}
          </Text>
          <Flex
            inline
            minW={15}
            align="center"
            justify="center"
            rounded="sm"
            border
            px={2}
            py={0.5}
            fontFamily="mono"
            fontSize="xs"
            fontWeight="bold"
            style={{
              borderColor: pctColor.border,
              backgroundColor: pctColor.bg,
              color: pctColor.text,
            }}
          >
            {tFormat("songRankingList.topPct", { pct: p.toFixed(1) })}
          </Flex>
        </Flex>
      </Flex>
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
      <Flex mt={2} direction="col" gap={1.5}>
        {Array.from({ length: 10 }).map((_, i) => (
          <Box asChild key={i} h={12} w="full" rounded="lg">
            <Skeleton />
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
          <Flex direction="col" gap={1} style={{ minWidth: 90 }}>
            <Text
              as="label"
              fontSize="2xs"
              fontWeight="bold"
              color="bpim-muted"
            >
              Level
            </Text>
            <Select value={levelFilter} onValueChange={setLevelFilter}>
              <Box
                asChild
                h={9}
                borderColor="bpim-border"
                bg="bpim-bg"
                color="bpim-text"
                _focus={{ ringColor: "blue-500" }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
              </Box>
              <Box
                asChild
                borderColor="bpim-border"
                bg="bpim-bg"
                color="bpim-text"
              >
                <SelectContent>
                  <SelectItem value="all">{t("common.all")}</SelectItem>
                  {ALL_LEVELS.map((lv) => (
                    <SelectItem key={lv} value={String(lv)}>
                      ☆{lv}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Box>
            </Select>
          </Flex>

          <Flex direction="col" gap={1} flex={1}>
            <Text
              as="label"
              fontSize="2xs"
              fontWeight="bold"
              color="bpim-muted"
            >
              Sort
            </Text>
            <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
              <Box
                asChild
                w="full"
                h={9}
                borderColor="bpim-border"
                bg="bpim-bg"
                color="bpim-text"
                _focus={{ ringColor: "blue-500" }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
              </Box>
              <Box
                asChild
                borderColor="bpim-border"
                bg="bpim-bg"
                color="bpim-text"
              >
                <SelectContent>
                  {SORT_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {t(o.labelKey)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Box>
            </Select>
          </Flex>

          <Flex direction="col" gap={1} flex={1}>
            <Text
              as="label"
              fontSize="2xs"
              fontWeight="bold"
              color="bpim-muted"
            >
              Search
            </Text>
            <SearchField
              value={searchQuery}
              onChange={handleSearchChange}
              label={t("songRankingList.searchPlaceholder")}
            />
          </Flex>
        </Flex>

        <Flex align="center" gap={3} px={3} py={1}>
          <Box minW={0} flex={1}>
            <Text fontSize="2xs" fontWeight="bold" color="bpim-muted">
              {t("songRankingList.colTitle")}
            </Text>
          </Box>
          <Flex shrink={0} align="center" gap={2}>
            <Text
              fontSize="2xs"
              fontWeight="bold"
              color="bpim-muted"
              whitespace="nowrap"
            >
              {t("songRankingList.colRank")}
            </Text>
            <Flex
              as="span"
              inline
              minW={15}
              align="center"
              justify="center"
              fontSize="2xs"
              fontWeight="bold"
              color="bpim-muted"
            >
              {t("songRankingList.colPct")}
            </Flex>
          </Flex>
        </Flex>

        {filtered.length === 0 ? (
          <Flex
            align="center"
            justify="center"
            fontSize="sm"
            color="bpim-muted"
            style={{ height: "calc(100svh - 440px)", minHeight: "300px" }}
          >
            {debouncedQuery || levelFilter !== "all"
              ? t("songRankingList.noMatch")
              : t("songRankingList.noData")}
          </Flex>
        ) : (
          <Box asChild rounded="xl" border borderColor="bpim-border">
            <List
              rowComponent={VirtualRow}
              rowCount={filtered.length}
              rowHeight={ITEM_SIZE}
              rowProps={rowProps}
              defaultHeight={500}
              overscanCount={5}
              style={{ height: "calc(100svh - 440px)", minHeight: "300px" }}
            />
          </Box>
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

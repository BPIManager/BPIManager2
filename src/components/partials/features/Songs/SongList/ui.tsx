import { useEffect, useState } from "react";
import { ChevronUp, ChevronDown, ChevronsUpDown } from "lucide-react";
import { List, type RowComponentProps } from "react-window";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import SongListSkeleton from "./skeleton";
import ElementChips from "@/components/partials/common/Songs/ElementChips";
import DifficultyBadge from "@/components/ui/complex/iidx/difficulty-badge/difficulty-badge";
import { ELEMENT_SORT_OPTIONS } from "@/constants/iidx/songElements";
import { sharePercent } from "@/utils/songs/chartElements";
import { SORT_OPTIONS } from "@/utils/songs/songListFilter";
import { IIDX_DIFFICULTIES } from "@/constants/iidx/bpiDifficulties";
import type { SongListItem } from "@/types/songs/songInfo";
import type { SortDir, SortKey } from "@/types/songs/songList";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

// ---- SortIcon ---------------------------------------------------------------

interface SortIconProps {
  sortKey: SortKey;
  currentKey: SortKey;
  dir: SortDir;
}

export function SortIcon({ sortKey, currentKey, dir }: SortIconProps) {
  if (sortKey !== currentKey)
    return <Box as={ChevronsUpDown} h={3} w={3} opacity={30} />;
  return dir === "asc" ? (
    <Box as={ChevronUp} h={3} w={3} color="bpim-primary" />
  ) : (
    <Box as={ChevronDown} h={3} w={3} color="bpim-primary" />
  );
}

// ---- SongFilterControls -----------------------------------------------------

interface SongFilterControlsProps {
  localSearch: string;
  onSearchChange: (v: string) => void;
  difficulties: Set<string>;
  onToggleDifficulty: (diff: string) => void;
  sortKey: SortKey;
  sortDir: SortDir;
  onSortClick: (key: SortKey) => void;
}

export function SongFilterControls({
  localSearch,
  onSearchChange,
  difficulties,
  onToggleDifficulty,
  sortKey,
  sortDir,
  onSortClick,
}: SongFilterControlsProps) {
  return (
    <Flex asChild direction="col" gap={3} p={4}>
      <DashCard>
        <Box
          asChild
          h={8}
          borderColor="bpim-border"
          bg="bpim-bg"
          color="bpim-text"
          fontSize="xs"
          _placeholder={{ color: "bpim-muted" }}
        >
          <Input
            placeholder="楽曲名で検索..."
            value={localSearch}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </Box>
        <Flex align="center" gap={2} wrap="wrap">
          <Text
            fontSize="2xs"
            fontWeight="bold"
            color="bpim-muted"
            w={20}
            shrink={0}
          >
            Difficulty
          </Text>
          <Flex h={8} align="center" wrap="wrap" gapX={4} gapY={2}>
            {IIDX_DIFFICULTIES.map((diff) => (
              <Flex key={diff} align="center" gap={2}>
                <Box
                  asChild
                  h={4}
                  w={4}
                  borderColor="bpim-border"
                  _checked={{ bg: "bpim-primary" }}
                >
                  <Checkbox
                    id={`diff-${diff}`}
                    checked={difficulties.has(diff)}
                    onCheckedChange={() => onToggleDifficulty(diff)}
                  />
                </Box>
                <Box
                  asChild
                  cursor="pointer"
                  fontSize="xs"
                  fontWeight="bold"
                  leading="none"
                  color="bpim-text"
                >
                  <Label htmlFor={`diff-${diff}`}>{diff.slice(0, 1)}</Label>
                </Box>
              </Flex>
            ))}
          </Flex>
        </Flex>
        <Flex align="center" gap={2} wrap="wrap">
          <Text
            fontSize="2xs"
            fontWeight="bold"
            color="bpim-muted"
            w={20}
            shrink={0}
          >
            Sort
          </Text>
          <Flex wrap="wrap" gap={1}>
            {SORT_OPTIONS.map((opt) => (
              <Flex
                as="button"
                key={opt.value}
                onClick={() => onSortClick(opt.value)}
                align="center"
                gap={0.5}
                rounded
                px={2}
                py={0.5}
                fontSize="2xs"
                fontWeight="bold"
                border
                transition="colors"
                bg={sortKey === opt.value ? "bpim-primary/20" : "bpim-overlay"}
                color={sortKey === opt.value ? "bpim-primary" : "bpim-muted"}
                borderColor={
                  sortKey === opt.value ? "bpim-primary/40" : "bpim-border"
                }
                _hover={{
                  borderColor:
                    sortKey === opt.value ? undefined : "bpim-primary/30",
                }}
              >
                {opt.label}
                <SortIcon
                  sortKey={opt.value}
                  currentKey={sortKey}
                  dir={sortDir}
                />
              </Flex>
            ))}
          </Flex>
        </Flex>
      </DashCard>
    </Flex>
  );
}

// ---- SongRow ----------------------------------------------------------------

interface SongRowProps {
  song: SongListItem;
  sortKey: SortKey;
}

export function SongRow({ song, sortKey }: SongRowProps) {
  const sortElement = ELEMENT_SORT_OPTIONS.find((o) => o.value === sortKey);
  const share = sortElement && song.elements?.[sortElement.element];

  return (
    <Flex
      asChild
      h="full"
      align="center"
      gap={3}
      rounded="lg"
      border
      borderColor="bpim-border"
      bg="bpim-surface"
      px={4}
      py={3}
      transition="colors"
      _hover={{ bg: "bpim-overlay/60" }}
    >
      <Link href={`/songs/${song.songId}/chart`}>
        <Flex minW={0} flex={1} direction="col" gap={1.5}>
          <Text
            as="p"
            fontSize="sm"
            fontWeight="bold"
            color="bpim-text"
            truncate
          >
            {song.title}
          </Text>
          <Flex wrap="wrap" align="center" gap={2}>
            <DifficultyBadge
              difficulty={song.difficulty}
              level={song.difficultyLevel}
            />
            <Text fontSize="xs" color="bpim-muted" fontFamily="mono">
              {song.notes} NOTES
            </Text>
            <Text fontSize="xs" color="bpim-muted" fontFamily="mono">
              {song.bpm} BPM
            </Text>
            {sortElement && share !== undefined && (
              <Text
                rounded
                bg="bpim-primary/20"
                px={1.5}
                py={0.5}
                fontSize="2xs"
                fontWeight="bold"
                color="bpim-primary"
              >
                {sortElement.label} {sharePercent(share)}%
              </Text>
            )}
          </Flex>
          <ElementChips elements={song.elements} />
        </Flex>
      </Link>
    </Flex>
  );
}

// ---- SongVirtualList --------------------------------------------------------

export const SONG_ROW_HEIGHT = 112;

interface VirtualRowProps {
  songs: SongListItem[];
  sortKey: SortKey;
}

function VirtualRow({
  index,
  style,
  songs,
  sortKey,
}: RowComponentProps<VirtualRowProps>) {
  const song = songs[index];
  return (
    <div style={{ ...style, paddingBottom: 8 }}>
      <SongRow song={song} sortKey={sortKey} />
    </div>
  );
}

function useListHeight(offset = 420): number {
  const [height, setHeight] = useState(600);

  useEffect(() => {
    const update = () => setHeight(Math.max(400, window.innerHeight - offset));
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [offset]);

  return height;
}

interface SongVirtualListProps {
  songs: SongListItem[];
  isLoading: boolean;
  sortKey: SortKey;
}

export function SongVirtualList({
  songs,
  isLoading,
  sortKey,
}: SongVirtualListProps) {
  const listHeight = useListHeight();

  if (isLoading) {
    return <SongListSkeleton />;
  }

  if (songs.length === 0) {
    return (
      <Text as="p" py={12} textAlign="center" fontSize="sm" color="bpim-muted">
        条件に一致する楽曲が見つかりませんでした
      </Text>
    );
  }

  return (
    <List
      style={{ height: listHeight }}
      rowComponent={VirtualRow}
      rowCount={songs.length}
      rowHeight={SONG_ROW_HEIGHT}
      rowProps={{ songs, sortKey }}
    />
  );
}

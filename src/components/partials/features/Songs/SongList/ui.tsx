import { useEffect, useState } from "react";
import { ChevronUp, ChevronDown, ChevronsUpDown } from "lucide-react";
import { List, type RowComponentProps } from "react-window";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import Text from "@/components/ui/complex/typography/text";
import SongListSkeleton from "./skeleton";
import ElementChips from "@/components/partials/common/Songs/ElementChips";
import DifficultyBadge from "@/components/partials/common/Songs/DifficultyBadge";
import { ELEMENT_SORT_OPTIONS } from "@/constants/iidx/songElements";
import { sharePercent } from "@/utils/songs/chartElements";
import { SORT_OPTIONS } from "@/utils/songs/songListFilter";
import { IIDX_DIFFICULTIES } from "@/constants/iidx/bpiDifficulties";
import type { SongListItem } from "@/types/songs/songInfo";
import type { SortDir, SortKey } from "@/types/songs/songList";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";

// ---- SortIcon ---------------------------------------------------------------

interface SortIconProps {
  sortKey: SortKey;
  currentKey: SortKey;
  dir: SortDir;
}

export function SortIcon({ sortKey, currentKey, dir }: SortIconProps) {
  if (sortKey !== currentKey)
    return <ChevronsUpDown className="h-3 w-3 opacity-30" />;
  return dir === "asc" ? (
    <ChevronUp className="h-3 w-3 text-bpim-primary" />
  ) : (
    <ChevronDown className="h-3 w-3 text-bpim-primary" />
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
    <Stack gap="lg" radius="card" border="default" surface="base" padding="xl">
      <Input
        placeholder="楽曲名で検索..."
        value={localSearch}
        onChange={(e) => onSearchChange(e.target.value)}
        className="h-8 border-bpim-border bg-bpim-bg text-bpim-text text-xs placeholder:text-bpim-muted"
      />
      <Inline gap="md" wrap align="center">
        <Text width="20" variant="eyebrow" noShrink>
          Difficulty
        </Text>
        <Inline height="8" gapX="xl" gapY="md" wrap align="center">
          {IIDX_DIFFICULTIES.map((diff) => (
            <Inline key={diff} gap="md" align="center">
              <Checkbox
                id={`diff-${diff}`}
                checked={difficulties.has(diff)}
                onCheckedChange={() => onToggleDifficulty(diff)}
                className="h-4 w-4 border-bpim-border data-[state=checked]:bg-bpim-primary"
              />
              <Text
                as="label"
                htmlFor={`diff-${diff}`}
                cursor="pointer"
                size="xs"
                weight="bold"
                color="text"
                leading="none"
              >
                {diff.slice(0, 1)}
              </Text>
            </Inline>
          ))}
        </Inline>
      </Inline>
      <Inline gap="md" wrap align="center">
        <Text width="20" variant="eyebrow" noShrink>
          Sort
        </Text>
        <Inline gap="xs" wrap align="stretch">
          {SORT_OPTIONS.map((opt) => (
            <Button
              key={opt.value}
              onClick={() => onSortClick(opt.value)}
              className={`${
                sortKey === opt.value
                  ? "border-bpim-primary/40"
                  : "hover:border-bpim-primary/30"
              }`}
              display={"flex"}
              align={"center"}
              gap={"micro"}
              radius={"base"}
              paddingX={"md"}
              paddingY={"micro"}
              textSize={"10px"}
              textWeight={"bold"}
              borderSide={"all"}
              transition={"colors"}
              background={sortKey === opt.value ? "primary-muted" : undefined}
              foreground={
                !(sortKey === opt.value)
                  ? "muted"
                  : sortKey === opt.value
                    ? "primary"
                    : undefined
              }
              surface={!(sortKey === opt.value) ? "overlay" : undefined}
              borderColor={!(sortKey === opt.value) ? "default" : undefined}
            >
              {opt.label}
              <SortIcon
                sortKey={opt.value}
                currentKey={sortKey}
                dir={sortDir}
              />
            </Button>
          ))}
        </Inline>
      </Inline>
    </Stack>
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
    <Link
      href={`/songs/${song.songId}/chart`}
      className="flex h-full items-center gap-3 rounded-lg border border-bpim-border bg-bpim-surface px-4 py-3 hover:bg-bpim-overlay/60 transition-colors"
    >
      <Stack gap="sm" minWidth="0" grow>
        <Text as="p" variant="strong" truncate>
          {song.title}
        </Text>
        <Inline gap="md" wrap align="center">
          <DifficultyBadge
            difficulty={song.difficulty}
            level={song.difficultyLevel}
          />
          <Text variant="supporting" family="mono">
            {song.notes} NOTES
          </Text>
          <Text variant="supporting" family="mono">
            {song.bpm} BPM
          </Text>
          {sortElement && share !== undefined && (
            <Text
              paddingX="sm"
              paddingY="micro"
              className="rounded bg-bpim-primary/20"
              variant="inherit"
              size="10px"
              weight="bold"
              color="primary"
            >
              {sortElement.label} {sharePercent(share)}%
            </Text>
          )}
        </Inline>
        <ElementChips elements={song.elements} />
      </Stack>
    </Link>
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
      <Text paddingY="6xl" as="p" variant="muted" align="center">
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

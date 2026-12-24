import { useEffect, useState } from "react";
import { List, type RowComponentProps } from "react-window";
import Link from "next/link";
import SongListSkeleton from "./skeleton";
import ElementChips from "@/components/ui/complex/iidx/element-chips/element-chips";
import SongInfoRow from "@/components/ui/complex/iidx/song-info-row/song-info-row";
import { ELEMENT_SORT_OPTIONS } from "@/constants/iidx/songElements";
import { sharePercent } from "@/utils/songs/chartElements";
import { SORT_OPTIONS } from "@/utils/songs/songListFilter";
import { IIDX_DIFFICULTIES } from "@/constants/iidx/bpiDifficulties";
import type { SongListItem } from "@/types/songs/songInfo";
import type { SortDir, SortKey } from "@/types/songs/songList";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import { useTranslation } from "@/hooks/common/useTranslation";
import Grid from "@/components/ui/complex/layout/box/grid";
import SearchField from "@/components/ui/complex/form/search-field/search-field";
import {
  FilterCheckboxGroup,
  FilterSelect,
} from "@/components/partials/common/ListControls/FilterControls";

// ---- SongFilterControls -----------------------------------------------------

interface SongFilterControlsProps {
  localSearch: string;
  onSearchChange: (v: string) => void;
  difficulties: Set<string>;
  onToggleDifficulty: (diff: string) => void;
  sortKey: SortKey;
  sortDir: SortDir;
  onSortChange: (key: SortKey) => void;
  onSortDirChange: (dir: SortDir) => void;
  /** 絞り込んだ曲数。読み込み中は渡さない */
  count?: number;
}

export function SongFilterControls({
  localSearch,
  onSearchChange,
  difficulties,
  onToggleDifficulty,
  sortKey,
  sortDir,
  onSortChange,
  onSortDirChange,
  count,
}: SongFilterControlsProps) {
  const { t, tFormat } = useTranslation();
  return (
    <Flex direction="col" gap={3}>
      <Grid cols={2} gap={2}>
        <FilterSelect
          label={t("filter.label.sort")}
          value={sortKey}
          onValueChange={(v) => onSortChange(v as SortKey)}
          options={SORT_OPTIONS.map((o) => ({
            value: o.value,
            label: tFormat("filter.sortBy", { name: o.label }),
          }))}
        />
        <FilterSelect
          label={t("filter.label.order")}
          value={sortDir}
          onValueChange={(v) => onSortDirChange(v as SortDir)}
          options={[
            { value: "asc", label: t("sort.asc") },
            { value: "desc", label: t("sort.desc") },
          ]}
        />
        <Box colSpan={2}>
          <SearchField
            value={localSearch}
            onChange={onSearchChange}
            label={t("filter.searchPlaceholder")}
          />
        </Box>
      </Grid>
      <Flex align="center" justify="between" gap={2}>
        <FilterCheckboxGroup
          inline
          label={t("filter.label.difficulty")}
          items={[...IIDX_DIFFICULTIES]}
          selected={[...difficulties] as (typeof IIDX_DIFFICULTIES)[number][]}
          onToggle={onToggleDifficulty}
          getLabel={(diff) => diff.charAt(0)}
        />
        {count !== undefined && (
          <Flex align="baseline" gap={1}>
            <Text textStyle="heading" numeric tone="default">
              {count}
            </Text>
            <Text textStyle="label" tone="muted">
              {t("filter.songUnit")}
            </Text>
          </Flex>
        )}
      </Flex>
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
    <SongInfoRow
      as={Link}
      href={`/songs/${song.songId}/chart`}
      h="full"
      title={song.title}
      difficulty={song.difficulty}
      difficultyLevel={song.difficultyLevel}
      notes={song.notes}
      bpm={song.bpm}
      figure={
        sortElement && share !== undefined
          ? { label: sortElement.label, value: `${sharePercent(share)}%` }
          : sortKey === "bpm"
            ? { label: "BPM", value: song.bpm }
            : undefined
      }
      footer={<ElementChips elements={song.elements} />}
    />
  );
}

// ---- SongVirtualList --------------------------------------------------------

export const SONG_ROW_HEIGHT = 96;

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
      <Text as="p" padY="3xl" textAlign="center" textStyle="lead" tone="muted">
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

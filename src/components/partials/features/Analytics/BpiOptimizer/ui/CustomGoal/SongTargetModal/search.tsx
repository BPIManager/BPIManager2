import { Search, CircleDashed } from "lucide-react";
import type { SongRow } from "@/components/partials/features/Analytics/BpiOptimizer/ui/CustomGoal/SongTargetModal/types";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { ALL_RADAR_CATEGORIES } from "@/constants/iidx/radars";

import type { RadarCategory } from "@/types/stats/radar";

import { RADAR_LABELS } from "../../shared";
import DifficultyBadge from "../../DifficultyBadge";
import {
  type SongSearchResult,
  type BpmBand,
} from "@/hooks/songs/useSongSearch";
import { useTranslation } from "@/hooks/common/useTranslation";
import {
  SearchMode,
  SEARCH_MODES,
  BPM_BANDS,
  SongSortOrder,
  SONG_SORT_ORDERS,
} from "@/components/partials/features/Analytics/BpiOptimizer/ui/CustomGoal/SongTargetModal/types";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

export interface SongSearchStepProps {
  query: string;
  setQuery: (value: string) => void;
  searchMode: SearchMode;
  setSearchMode: (value: SearchMode) => void;
  radarCategory: RadarCategory | null;
  setRadarCategory: (value: RadarCategory | null) => void;
  bpmBand: BpmBand | null;
  setBpmBand: (value: BpmBand | null) => void;
  sortOrder: SongSortOrder;
  setSortOrder: (value: SongSortOrder) => void;
  hasBrowseSelection: boolean;
  isLoading: boolean;
  displaySongRows: SongRow[];
  setSelectedSong: (value: SongSearchResult | null) => void;
  t: ReturnType<typeof useTranslation>["t"];
}

/** 曲の検索・絞り込み・一覧（曲を選ぶ段階）。 */
export const SongSearchStep = ({
  query,
  setQuery,
  searchMode,
  setSearchMode,
  radarCategory,
  setRadarCategory,
  bpmBand,
  setBpmBand,
  sortOrder,
  setSortOrder,
  hasBrowseSelection,
  isLoading,
  displaySongRows,
  setSelectedSong,
  t,
}: SongSearchStepProps) => {
  return (
    <Stack gap="lg" minWidth="0">
      <Inline
        background="overlay-faint"
        gap="xs"
        align="stretch"
        minWidth="0"
        radius="lg"
        padding="xs"
      >
        {SEARCH_MODES.map((mode) => (
          <Button
            variant="unstyled"
            key={mode}
            type="button"
            onClick={() => setSearchMode(mode)}
            grow={true}
            truncate={true}
            radius={"md"}
            paddingY={"sm"}
            textSize={"11px"}
            textWeight={"bold"}
            transition={"colors"}
            background={searchMode === mode ? "primary" : undefined}
            foreground={
              !(searchMode === mode)
                ? "muted"
                : searchMode === mode
                  ? "white"
                  : undefined
            }
            hoverForeground={!(searchMode === mode) ? "text" : undefined}
          >
            {t(`optimizer.customGoal.searchMode.${mode}`)}
          </Button>
        ))}
      </Inline>

      {searchMode === "title" && (
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-bpim-muted" />
          <Input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("optimizer.customGoal.searchPlaceholder")}
            className="pl-8 h-9"
          />
        </div>
      )}

      {searchMode === "radar" && (
        <Stack gap="md" minWidth="0">
          <Inline gap="sm" wrap align="stretch" minWidth="0">
            {ALL_RADAR_CATEGORIES.map((cat) => (
              <Button
                key={cat}
                type="button"
                variant={radarCategory === cat ? "default" : "outline"}
                size="sm"
                onClick={() => setRadarCategory(cat)}
              >
                {RADAR_LABELS[cat]}
              </Button>
            ))}
          </Inline>
          {radarCategory != null && (
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-bpim-muted" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("optimizer.customGoal.filterByTitle")}
                className="pl-8 h-9"
              />
            </div>
          )}
        </Stack>
      )}

      {searchMode === "bpm" && (
        <Stack gap="md" minWidth="0">
          <Inline gap="sm" wrap align="stretch" minWidth="0">
            {BPM_BANDS.map((band) => (
              <Button
                key={band}
                type="button"
                variant={bpmBand === band ? "default" : "outline"}
                size="sm"
                onClick={() => setBpmBand(band)}
              >
                {t(`optimizer.customGoal.bpmBand.${band}`)}
              </Button>
            ))}
          </Inline>
          {bpmBand != null && (
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-bpim-muted" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("optimizer.customGoal.filterByTitle")}
                className="pl-8 h-9"
              />
            </div>
          )}
        </Stack>
      )}

      {hasBrowseSelection && (
        <Inline gap="sm" wrap align="stretch" minWidth="0">
          {SONG_SORT_ORDERS.map((order) => (
            <Button
              key={order}
              type="button"
              variant={sortOrder === order ? "default" : "outline"}
              size="sm"
              onClick={() => setSortOrder(order)}
            >
              {t(`optimizer.customGoal.sortOrder.${order}`)}
            </Button>
          ))}
        </Inline>
      )}

      <Stack
        maxHeight="72"
        overflowX="hidden"
        scrollbar="custom"
        gap="xs"
        minWidth="0"
        scrollable
      >
        {isLoading && (
          <Inline gap="none" align="center" justify="center" paddingY="4xl">
            <CircleDashed className="h-4 w-4 animate-spin text-bpim-muted" />
          </Inline>
        )}
        {!isLoading && hasBrowseSelection && displaySongRows.length === 0 && (
          <Text
            paddingY="4xl"
            variant="inherit"
            as="p"
            size="xs"
            color="subtle"
            align="center"
          >
            {t("optimizer.customGoal.noResults")}
          </Text>
        )}
        {displaySongRows.map(({ song, currentEx, currentBpi }) => (
          <Button
            variant="unstyled"
            key={`${song.songId}`}
            onClick={() => setSelectedSong(song)}
            hoverBackground="overlay-muted"
            transition="colors"
            display="flex"
            minWidth="0"
            align="center"
            gap="md"
            paddingX="md"
            paddingY="md"
            textAlign="left"
            fullWidth
          >
            <DifficultyBadge difficulty={song.difficulty} size="xs" />
            <Text grow variant="body" minWidth="0" truncate>
              {song.title}
            </Text>
            <Stack width="14" gap="micro" align="end" noShrink>
              <Text variant="strong-small" family="mono">
                {currentEx != null ? currentEx : "-"}
              </Text>
              <Text variant="caption" family="mono">
                {currentBpi != null ? `BPI ${currentBpi.toFixed(2)}` : "-"}
              </Text>
            </Stack>
          </Button>
        ))}
      </Stack>
    </Stack>
  );
};

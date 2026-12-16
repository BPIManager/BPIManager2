import { CircleDashed } from "lucide-react";
import type { SongRow } from "@/components/partials/features/Analytics/BpiOptimizer/ui/CustomGoal/SongTargetModal/types";

import { Button } from "@/components/ui/button";

import { ALL_RADAR_CATEGORIES } from "@/constants/iidx/radars";

import type { RadarCategory } from "@/types/stats/radar";

import { RADAR_LABELS } from "../../shared";
import DifficultyChip from "@/components/ui/complex/iidx/difficulty-chip/difficulty-chip";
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
import SegmentedControl from "@/components/ui/complex/navigation/segmented-control/segmented-control";
import SearchField from "@/components/ui/complex/form/search-field/search-field";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import InlineSpinner from "@/components/ui/complex/feedback/inline-spinner/inline-spinner";
import Surface from "@/components/ui/complex/layout/surface/surface";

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
    <Flex minW={0} direction="col" gap={3}>
      <SegmentedControl
        fullWidth
        label={t("optimizer.customGoal.searchMode.title")}
        value={searchMode}
        onChange={setSearchMode}
        options={SEARCH_MODES.map((mode) => ({
          value: mode,
          label: t(`optimizer.customGoal.searchMode.${mode}`),
        }))}
      />

      {searchMode === "title" && (
        <SearchField
          autoFocus
          value={query}
          onChange={setQuery}
          label={t("optimizer.customGoal.searchPlaceholder")}
        />
      )}

      {searchMode === "radar" && (
        <Flex minW={0} direction="col" gap={2}>
          <Flex minW={0} wrap="wrap" gap={1.5}>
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
          </Flex>
          {radarCategory != null && (
            <SearchField
              value={query}
              onChange={setQuery}
              label={t("optimizer.customGoal.filterByTitle")}
            />
          )}
        </Flex>
      )}

      {searchMode === "bpm" && (
        <Flex minW={0} direction="col" gap={2}>
          <Flex minW={0} wrap="wrap" gap={1.5}>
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
          </Flex>
          {bpmBand != null && (
            <SearchField
              value={query}
              onChange={setQuery}
              label={t("optimizer.customGoal.filterByTitle")}
            />
          )}
        </Flex>
      )}

      {hasBrowseSelection && (
        <Flex minW={0} wrap="wrap" gap={1.5}>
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
        </Flex>
      )}

      <Flex
        minW={0}
        maxH={72}
        direction="col"
        gap={1}
        overflowX="hidden"
        overflowY="auto"
      >
        {isLoading && (
          <Flex align="center" justify="center" padY="2xl">
            <InlineSpinner icon={CircleDashed} tone="muted" />
          </Flex>
        )}
        {!isLoading && hasBrowseSelection && displaySongRows.length === 0 && (
          <Text
            as="p"
            padY="2xl"
            textAlign="center"
            textStyle="body"
            tone="subtle"
          >
            {t("optimizer.customGoal.noResults")}
          </Text>
        )}
        {displaySongRows.map(({ song, currentEx, currentBpi }) => (
          <Surface
            display="flex"
            variant="ghost"
            padding="md"
            interactive
            as="button"
            key={`${song.songId}`}
            onClick={() => setSelectedSong(song)}
            w="full"
            minW={0}
            align="center"
            gap={2}
            textAlign="left"
          >
            <DifficultyChip difficulty={song.difficulty} shape="tag">
              {song.difficulty.charAt(0)}
            </DifficultyChip>
            <Text minW={0} flex={1} truncate textStyle="lead" tone="default">
              {song.title}
            </Text>
            <Flex w={14} shrink={0} direction="col" align="end" gap={0.5}>
              <Text textStyle="bodyStrong" numeric tone="default">
                {currentEx != null ? currentEx : "-"}
              </Text>
              <Text textStyle="caption" numeric tone="muted">
                {currentBpi != null ? `BPI ${currentBpi.toFixed(2)}` : "-"}
              </Text>
            </Flex>
          </Surface>
        ))}
      </Flex>
    </Flex>
  );
};

"use client";

import { useSongListFilter } from "@/hooks/songs/useSongListFilter";
import { SongFilterControls, SongVirtualList } from "./ui";
import FetchErrorState from "@/components/partials/common/ErrorStates/FetchErrorState";
import Text from "@/components/ui/complex/typography/text";
import { Stack } from "@/components/ui/complex/layout/layout";

function SongListContent() {
  const {
    localSearch,
    setLocalSearch,
    difficulties,
    toggleDifficulty,
    sortKey,
    sortDir,
    handleSortClick,
    isLoading,
    isError,
    filteredSongs,
  } = useSongListFilter();

  if (isError) {
    return <FetchErrorState error={isError} />;
  }

  return (
    <Stack gap="xl">
      <SongFilterControls
        localSearch={localSearch}
        onSearchChange={setLocalSearch}
        difficulties={difficulties}
        onToggleDifficulty={toggleDifficulty}
        sortKey={sortKey}
        sortDir={sortDir}
        onSortClick={handleSortClick}
      />

      <Text as="p" variant="supporting">
        {isLoading ? "読み込み中..." : `${filteredSongs.length} 曲`}
      </Text>

      <SongVirtualList
        songs={filteredSongs}
        isLoading={isLoading}
        sortKey={sortKey}
      />
    </Stack>
  );
}

export default SongListContent;

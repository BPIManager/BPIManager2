"use client";

import { useSongListFilter } from "@/hooks/songs/useSongListFilter";
import { SongFilterControls, SongVirtualList } from "./ui";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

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
    <Flex direction="col" gap={4}>
      <SongFilterControls
        localSearch={localSearch}
        onSearchChange={setLocalSearch}
        difficulties={difficulties}
        onToggleDifficulty={toggleDifficulty}
        sortKey={sortKey}
        sortDir={sortDir}
        onSortClick={handleSortClick}
      />

      <Text as="p" fontSize="xs" color="bpim-muted">
        {isLoading ? "読み込み中..." : `${filteredSongs.length} 曲`}
      </Text>

      <SongVirtualList
        songs={filteredSongs}
        isLoading={isLoading}
        sortKey={sortKey}
      />
    </Flex>
  );
}

export default SongListContent;

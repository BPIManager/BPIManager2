"use client";

import { useSongListFilter } from "@/hooks/songs/useSongListFilter";
import { SongFilterControls, SongVirtualList } from "./ui";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import Flex from "@/components/ui/complex/layout/box/flex";

function SongListContent() {
  const {
    localSearch,
    setLocalSearch,
    difficulties,
    toggleDifficulty,
    sortKey,
    sortDir,
    setSortKey,
    setSortDir,
    isLoading,
    isError,
    filteredSongs,
  } = useSongListFilter();

  if (isError) {
    return <FetchErrorState error={isError} />;
  }

  return (
    <Flex direction="col" gap={3}>
      <SongFilterControls
        localSearch={localSearch}
        onSearchChange={setLocalSearch}
        difficulties={difficulties}
        onToggleDifficulty={toggleDifficulty}
        sortKey={sortKey}
        sortDir={sortDir}
        onSortChange={setSortKey}
        onSortDirChange={setSortDir}
        count={isLoading ? undefined : filteredSongs.length}
      />

      <SongVirtualList
        songs={filteredSongs}
        isLoading={isLoading}
        sortKey={sortKey}
      />
    </Flex>
  );
}

export default SongListContent;

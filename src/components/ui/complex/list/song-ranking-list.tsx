import type { ComponentProps, Ref } from "react";
import type { ListImperativeAPI } from "react-window";
import type { SongRankingEntry } from "@/types/users/ranking";
import { SongRankingRow, SongRankingTableHeader } from "../row/song-ranking-row";
import VirtualList from "./virtual-list";

export default function SongRankingList({ entries, onSelect, listRef, notes, highlightUserId, labels, selfExScore }: {
  entries: readonly SongRankingEntry[];
  onSelect: (userId: string) => void;
  listRef?: Ref<ListImperativeAPI>;
  notes?: number;
  highlightUserId?: string;
  selfExScore?: number | null;
  labels: ComponentProps<typeof SongRankingRow>["labels"];
}) {
  const score = selfExScore !== undefined ? selfExScore : (entries.find((entry) => entry.isSelf)?.exScore ?? undefined);
  return (
    <div className="min-w-0 overflow-hidden rounded-md border border-bpim-border">
      <SongRankingTableHeader
        showDiff={score !== undefined}
        rateLabel={notes != null ? "EX / %" : "EX / BPI"}
        playerLabel={labels.player}
        differenceLabel={labels.difference}
      />
      <div className="h-[40svh]">
        <VirtualList items={entries} rowHeight={48} listRef={listRef} renderItem={(row) => (
          <SongRankingRow row={row} selfExScore={score} onNavigate={onSelect} notes={notes} highlightUserId={highlightUserId} labels={labels} />
        )} />
      </div>
    </div>
  );
}

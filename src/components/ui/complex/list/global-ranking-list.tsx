import type { Ref } from "react";
import type { ListImperativeAPI } from "react-window";
import type { RankingEntry } from "@/types/users/ranking";
import GlobalRankingRow from "../row/global-ranking-row";
import VirtualList from "./virtual-list";

export default function GlobalRankingList({ entries, onSelect, listRef }: {
  entries: readonly RankingEntry[];
  onSelect: (userId: string) => void;
  listRef?: Ref<ListImperativeAPI>;
}) {
  return (
    <div className="h-[max(350px,calc(100svh-440px))] overflow-hidden rounded-xl border border-bpim-border">
      <VirtualList items={entries} rowHeight={58} listRef={listRef} renderItem={(entry) => (
        <div className="px-2 py-0.75"><GlobalRankingRow entry={entry} onClick={onSelect} /></div>
      )} />
    </div>
  );
}

import { useRef, useState } from "react";
import { List, type ListImperativeAPI, type RowComponentProps } from "react-window";
import RankingRow from "@/components/partials/features/Ranking/row";
import { RankingList as CurrentSongRanking } from "@/components/partials/modal/SongDetail/Rivals/ui";
import GlobalRankingList from "@/components/ui/complex/list/global-ranking-list";
import SongRankingList from "@/components/ui/complex/list/song-ranking-list";
import { Button } from "@/components/ui/button";
import { globalEntries, songEntries, songRankingLabels } from "./ranking-fixtures";
import type { ReviewCase } from "./ReviewComparison";

function CurrentGlobalRow({ index, style, ariaAttributes, onSelect }: RowComponentProps<{ onSelect: (id: string) => void }>) {
  return <div {...ariaAttributes} style={{ ...style, padding: "3px 8px" }}><RankingRow entry={globalEntries[index]} onClick={onSelect} /></div>;
}

function RankingExample({ current, kind }: { current?: boolean; kind: "global" | "song" | "rate" | "rivals" }) {
  const listRef = useRef<ListImperativeAPI>(null);
  const [selected, select] = useState("");
  const notes = kind === "rate" ? 1850 : undefined;
  const highlightUserId = kind === "rivals" ? "27" : undefined;
  const entries = kind === "rivals" ? [
    ...songEntries.slice(0, 8),
    { rank: 0, userId: "arena", userName: "A1 平均", profileImage: null, exScore: 3450, bpi: 78.12, isSelf: false, isVirtual: true, tag: { label: "ARENA", color: "var(--color-bpim-warning)" } },
    ...songEntries.slice(8, 35),
  ] : songEntries;
  const selfIndex = entries.findIndex((entry) => entry.isSelf);
  const button = (
    <div className="flex items-center gap-3">
      <Button size="sm" variant="outline" onClick={() => listRef.current?.scrollToRow({ index: selfIndex, align: "center" })}>自分の順位へ</Button>
      {selected && <output className="text-xs text-bpim-muted">選択したユーザー {selected}</output>}
    </div>
  );

  if (kind !== "global") {
    return <>{button}{current
      ? <CurrentSongRanking rankings={entries} listRef={listRef} onNavigate={select} notes={notes} highlightUserId={highlightUserId} />
      : <SongRankingList entries={entries} listRef={listRef} onSelect={select} notes={notes} highlightUserId={highlightUserId} labels={songRankingLabels} />}</>;
  }

  return <>{button}{current ? (
    <List listRef={listRef} rowCount={globalEntries.length} rowHeight={58} rowComponent={CurrentGlobalRow} rowProps={{ onSelect: select }}
      overscanCount={5} defaultHeight={500} className="rounded-xl border border-bpim-border"
      style={{ height: "calc(100svh - 440px)", minHeight: "350px" }} />
  ) : <GlobalRankingList entries={globalEntries} listRef={listRef} onSelect={select} />}</>;
}

export const rankingCases: ReviewCase[] = [
  { label: "全体ランキング", sources: ["features/Ranking/index.tsx", "features/Ranking/row.tsx"], current: <RankingExample kind="global" current />, proposal: <RankingExample kind="global" /> },
  { label: "楽曲モーダル・楽曲詳細の全体ランキング（EX / BPI）", sources: ["modal/SongDetail/Rivals/ui.tsx", "modal/SongDetail/Rivals/GlobalRankingBody.tsx", "features/Songs/SongDetail/Ranking/index.tsx"], current: <RankingExample kind="song" current />, proposal: <RankingExample kind="song" /> },
  { label: "楽曲モーダルのライバルランキング", sources: ["modal/SongDetail/Rivals/RivalRankingBody.tsx", "common/Songs/SongRankingListRow/index.tsx"], current: <RankingExample kind="rivals" current />, proposal: <RankingExample kind="rivals" /> },
  { label: "楽曲モーダルの BPI 未算出譜面（EX / %）", sources: ["modal/SongDetail/Rivals/ui.tsx", "common/Songs/SongRankingListRow/index.tsx"], current: <RankingExample kind="rate" current />, proposal: <RankingExample kind="rate" /> },
];

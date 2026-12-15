import type { RowComponentProps } from "react-window";
import type { SongRankingEntry } from "@/types/users/ranking";
import { useSongRankingLabels } from "@/hooks/songs/useSongRankingLabels";
import { SongRankingRow } from "@/components/ui/complex/row/song-ranking-row";

export interface SongRankingRowProps {
  rankings: SongRankingEntry[];
  selfExScore?: number | null;
  onNavigate: (userId: string) => void;
  notes?: number;
  highlightUserId?: string;
}

export function SongRankingListRow({ index, style, ariaAttributes, rankings, selfExScore, onNavigate, notes, highlightUserId }: RowComponentProps<SongRankingRowProps>) {
  const labels = useSongRankingLabels();
  const row = rankings[index];
  if (!row) return null;
  return (
    <div style={style} {...ariaAttributes}>
      <SongRankingRow
        row={row}
        selfExScore={selfExScore}
        onNavigate={onNavigate}
        notes={notes}
        highlightUserId={highlightUserId}
        labels={labels}
      />
    </div>
  );
}

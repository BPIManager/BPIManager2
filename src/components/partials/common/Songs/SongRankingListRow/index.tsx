import type { RowComponentProps } from "react-window";
import type { SongRankingEntry } from "@/types/users/ranking";
import { useTranslation } from "@/hooks/common/useTranslation";
import { SongRankingRow } from "@/components/ui/complex/row/song-ranking-row";
export { SongRankingTableHeader } from "@/components/ui/complex/row/song-ranking-row";

export const RANKING_ROW_HEIGHT = 48;

export interface SongRankingRowProps {
  rankings: SongRankingEntry[];
  selfExScore?: number | null;
  onNavigate: (userId: string) => void;
  notes?: number;
  highlightUserId?: string;
}

export function SongRankingListRow({ index, style, ariaAttributes, rankings, selfExScore, onNavigate, notes, highlightUserId }: RowComponentProps<SongRankingRowProps>) {
  const { t } = useTranslation();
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
        labels={{ privateUser: t("common.privateUser"), you: t("common.you"), viewing: t("songDetail.rivals.viewing"), compareTarget: t("songDetail.compareTarget") }}
      />
    </div>
  );
}

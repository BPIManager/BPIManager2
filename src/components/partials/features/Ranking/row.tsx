import GlobalRankingRow from "@/components/ui/complex/row/global-ranking-row";
import type { RankingEntry } from "@/types/users/ranking";

export default function RankingRow({ entry, onClick, style }: {
  entry: RankingEntry;
  onClick?: (userId: string) => void;
  style?: React.CSSProperties;
}) {
  return <div style={style}><GlobalRankingRow entry={entry} onClick={onClick} /></div>;
}

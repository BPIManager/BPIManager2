import type { SongWithScore } from "@/types/songs/score";
import ScoreRow from "./score-row";

export interface AllSongsScoreRowProps {
  song: SongWithScore;
  comparing?: boolean;
  onSelect: () => void;
}

export default function AllSongsScoreRow(props: AllSongsScoreRowProps) {
  return <ScoreRow {...props} mode="rate" />;
}

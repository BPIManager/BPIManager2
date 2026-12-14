import type { SongWithScore } from "@/types/songs/score";
import ScoreList from "./score-list";

export interface AllSongsScoreListProps {
  caption: string;
  songs: readonly SongWithScore[];
  comparing?: boolean;
  onSongSelect: (song: SongWithScore) => void;
}

export default function AllSongsScoreList(props: AllSongsScoreListProps) {
  return <ScoreList {...props} mode="rate" />;
}

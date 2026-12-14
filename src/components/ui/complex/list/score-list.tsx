import type { ReactNode } from "react";
import type { SongWithScore } from "@/types/songs/score";
import ScoreRow, { type ScoreRowProps } from "@/components/ui/complex/row/score-row";

export interface ScoreListProps {
  caption: string;
  songs: readonly SongWithScore[];
  comparison?: ScoreRowProps["comparison"];
  onSongSelect: (song: SongWithScore) => void;
  renderDetails?: (song: SongWithScore) => ReactNode;
  mode?: ScoreRowProps["mode"];
  comparing?: boolean;
}

export default function ScoreList({ caption, songs, comparison, onSongSelect, renderDetails, mode, comparing }: ScoreListProps) {
  return (
    <ul aria-label={caption} className="@container flex w-full flex-col gap-2 p-2">
      {songs.map((song) => (
        <li key={`${song.songId}-${song.difficulty}-${song.areaId ?? ""}`}>
          <ScoreRow song={song} comparison={comparison} mode={mode} comparing={comparing} onSelect={() => onSongSelect(song)} details={renderDetails?.(song)} />
        </li>
      ))}
    </ul>
  );
}

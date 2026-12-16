import Link from "next/link";
import { ELEMENT_LABELS } from "@bpim/chart-detect";
import type { SimilarSongItem } from "@/types/songs/songInfo";
import SongInfoRow, {
  SongInfoLine,
  SongInfoTag,
} from "@/components/ui/complex/iidx/song-info-row/song-info-row";

/** 類似楽曲の 1 行 */
function SimilarSongRow({
  song,
  onOpen,
}: {
  song: SimilarSongItem;
  /** 押したとき。渡さなければ楽曲ページへ移る */ onOpen?: () => void;
}) {
  const info = {
    title: song.title,
    difficulty: song.difficulty,
    difficultyLevel: song.difficultyLevel,
    notes: song.notes,
    bpm: song.bpm,
    footer: song.common.length > 0 && (
      <SongInfoLine label="共通">
        {song.common.map((e) => (
          <SongInfoTag key={e}>{ELEMENT_LABELS[e]}</SongInfoTag>
        ))}
      </SongInfoLine>
    ),
  };
  return onOpen ? (
    <SongInfoRow type="button" onClick={onOpen} {...info} />
  ) : (
    <SongInfoRow as={Link} href={`/songs/${song.songId}/chart`} {...info} />
  );
}

export default SimilarSongRow;

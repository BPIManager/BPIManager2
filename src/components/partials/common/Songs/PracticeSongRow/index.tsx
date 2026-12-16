import Link from "next/link";
import type { ElementId } from "@bpim/chart-detect";
import { ExternalLink } from "lucide-react";
import type { PracticeSong } from "@/types/songs/practice";
import { formatSection } from "@/utils/songs/chartElements";
import { buildTextageUrl } from "@/utils/songs/links";
import Box from "@/components/ui/complex/layout/box/box";
import Text from "@/components/ui/complex/layout/box/text";
import SongInfoRow, {
  SongInfoLine,
  SongInfoTag,
} from "@/components/ui/complex/iidx/song-info-row/song-info-row";

const MAX_SECTIONS = 3;

/** 練習曲の 1 行。☆11・12 は譜面タブへ、楽曲ページのない ☆10 は textage へ移る */
function PracticeSongRow({
  song,
  element,
  onOpen,
}: {
  song: PracticeSong;
  element: ElementId;
  /** 押したとき。渡さなければページを移る */ onOpen?: () => void;
}) {
  const info = {
    title: song.title,
    titleAddon: !onOpen && song.bpiSongId === null && (
      <Box
        as={ExternalLink}
        h={3.5}
        w={3.5}
        shrink={0}
        tone="muted"
        aria-label="textage で開く"
      />
    ),
    difficulty: song.difficulty,
    difficultyLevel: song.difficultyLevel,
    notes: song.notes,
    bpm: song.bpm,
    footer: song.sections.length > 0 && (
      <SongInfoLine label="強い所">
        {song.sections.slice(0, MAX_SECTIONS).map((s) => (
          <Text key={s.from} tone="default">
            {formatSection(s)}
          </Text>
        ))}
      </SongInfoLine>
    ),
    trailing: song.isMain && <SongInfoTag>主な要素</SongInfoTag>,
  };
  const first = song.sections[0]?.from;
  return (
    <li>
      {onOpen ? (
        <SongInfoRow type="button" onClick={onOpen} {...info} />
      ) : song.bpiSongId !== null ? (
        <SongInfoRow
          as={Link}
          href={{
            pathname: `/songs/${song.bpiSongId}/chart`,
            query: { element, ...(first ? { measure: first } : {}) },
          }}
          {...info}
        />
      ) : (
        <SongInfoRow
          as="a"
          href={buildTextageUrl(song.textage, 1) ?? undefined}
          target="_blank"
          rel="noopener noreferrer"
          {...info}
        />
      )}
    </li>
  );
}

export default PracticeSongRow;

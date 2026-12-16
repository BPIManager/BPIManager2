import Link from "next/link";
import type { ElementId } from "@bpim/chart-detect";
import { ExternalLink } from "lucide-react";
import DifficultyBadge from "@/components/ui/complex/iidx/difficulty-badge/difficulty-badge";
import type { PracticeSong } from "@/types/songs/practice";
import { formatSection } from "@/utils/songs/chartElements";
import { buildTextageUrl } from "@/utils/songs/links";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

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
  const inner = (
    <>
      <Flex minW={0} flex={1} direction="col" gap={1.5}>
        <Flex
          as="p"
          align="center"
          gap={1.5}
          textStyle="heading"
          tone="default"
        >
          <Text truncate>{song.title}</Text>
          {!onOpen && song.bpiSongId === null && (
            <Box
              as={ExternalLink}
              h={3.5}
              w={3.5}
              shrink={0}
              tone="muted"
              aria-label="textage で開く"
            />
          )}
        </Flex>
        <Flex wrap="wrap" align="center" gapX={3} gapY={1}>
          <DifficultyBadge
            difficulty={song.difficulty}
            level={song.difficultyLevel}
          />
          <Text textStyle="body" numeric tone="muted">
            {song.notes} NOTES
          </Text>
          <Text textStyle="body" numeric tone="muted">
            {song.bpm} BPM
          </Text>
        </Flex>
        {song.sections.length > 0 && (
          <Flex wrap="wrap" align="center" gapX={2} gapY={1} textStyle="body">
            <Text tone="muted">強い所</Text>
            {song.sections.slice(0, MAX_SECTIONS).map((s) => (
              <Text key={s.from} tone="default">
                {formatSection(s)}
              </Text>
            ))}
          </Flex>
        )}
      </Flex>
      {song.isMain && (
        <Surface
          as="span"
          variant="accent"
          padding="xs"
          shrink={0}
          textStyle="bodyStrong"
          tone="primary"
        >
          主な要素
        </Surface>
      )}
    </>
  );
  const className =
    "flex w-full items-center gap-3 rounded-lg border border-bpim-border bg-bpim-surface px-4 py-3 text-left transition-colors hover:bg-bpim-overlay/60 focus-visible:outline-2 focus-visible:outline-bpim-primary";
  const first = song.sections[0]?.from;
  return (
    <li>
      {onOpen ? (
        <button type="button" onClick={onOpen} className={className}>
          {inner}
        </button>
      ) : song.bpiSongId !== null ? (
        <Link
          href={{
            pathname: `/songs/${song.bpiSongId}/chart`,
            query: { element, ...(first ? { measure: first } : {}) },
          }}
          className={className}
        >
          {inner}
        </Link>
      ) : (
        <a
          href={buildTextageUrl(song.textage, 1) ?? undefined}
          target="_blank"
          rel="noopener noreferrer"
          className={className}
        >
          {inner}
        </a>
      )}
    </li>
  );
}

export default PracticeSongRow;

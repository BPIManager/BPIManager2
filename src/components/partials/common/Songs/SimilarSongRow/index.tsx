import Link from "next/link";
import { ELEMENT_LABELS } from "@bpim/chart-detect";
import DifficultyBadge from "@/components/ui/complex/iidx/difficulty-badge/difficulty-badge";
import type { SimilarSongItem } from "@/types/songs/songInfo";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

/** 類似楽曲の 1 行 */
function SimilarSongRow({
  song,
  onOpen,
}: {
  song: SimilarSongItem;
  /** 押したとき。渡さなければ楽曲ページへ移る */ onOpen?: () => void;
}) {
  const inner = (
    <Flex minW={0} flex={1} direction="col" gap={1.5}>
      <Text as="p" truncate textStyle="heading" tone="default">
        {song.title}
      </Text>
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
      {song.common.length > 0 && (
        <Flex wrap="wrap" align="center" gap={1.5} textStyle="body">
          <Text tone="muted">共通</Text>
          {song.common.map((e) => (
            <Surface
              as="span"
              variant="accent"
              padding="xs"
              key={e}
              textStyle="strong"
              tone="primary"
            >
              {ELEMENT_LABELS[e]}
            </Surface>
          ))}
        </Flex>
      )}
    </Flex>
  );
  const className =
    "flex w-full items-center gap-3 rounded-lg border border-bpim-border bg-bpim-surface px-4 py-3 text-left transition-colors hover:bg-bpim-overlay/60 focus-visible:outline-2 focus-visible:outline-bpim-primary";
  return onOpen ? (
    <button type="button" onClick={onOpen} className={className}>
      {inner}
    </button>
  ) : (
    <Link href={`/songs/${song.songId}/chart`} className={className}>
      {inner}
    </Link>
  );
}

export default SimilarSongRow;

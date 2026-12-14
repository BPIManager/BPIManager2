import Link from "next/link";
import { ELEMENT_LABELS } from "@bpim/chart-detect";
import DifficultyBadge from "@/components/partials/common/Songs/DifficultyBadge";
import type { SimilarSongItem } from "@/types/songs/songInfo";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";

/** 類似楽曲の 1 行 */
function SimilarSongRow({
  song,
  onOpen,
}: {
  song: SimilarSongItem;
  /** 押したとき。渡さなければ楽曲ページへ移る */ onOpen?: () => void;
}) {
  const inner = (
    <Stack gap="sm" minWidth="0" grow>
      <Text as="p" variant="strong" truncate>
        {song.title}
      </Text>
      <Inline gapX="lg" gapY="xs" wrap align="center">
        <DifficultyBadge
          difficulty={song.difficulty}
          level={song.difficultyLevel}
        />
        <Text variant="supporting" family="mono">
          {song.notes} NOTES
        </Text>
        <Text variant="supporting" family="mono">
          {song.bpm} BPM
        </Text>
      </Inline>
      {song.common.length > 0 && (
        <Inline textSize="xs" gap="sm" wrap align="center">
          <Text variant="inherit" color="muted">
            共通
          </Text>
          {song.common.map((e) => (
            <Text
              key={e}
              paddingX="sm"
              paddingY="micro"
              className="rounded bg-bpim-primary/20"
              variant="inherit"
              weight="bold"
              color="primary"
            >
              {ELEMENT_LABELS[e]}
            </Text>
          ))}
        </Inline>
      )}
    </Stack>
  );
  const className =
    "flex w-full items-center gap-3 rounded-lg border border-bpim-border bg-bpim-surface px-4 py-3 text-left transition-colors hover:bg-bpim-overlay/60 focus-visible:outline-2 focus-visible:outline-bpim-primary";
  return onOpen ? (
    <Button
      variant="unstyled"
      type="button"
      onClick={onOpen}
      display={"flex"}
      fullWidth={true}
      align={"center"}
      gap={"lg"}
      radius={"lg"}
      borderSide={"all"}
      borderColor={"default"}
      surface={"base"}
      paddingX={"xl"}
      paddingY={"lg"}
      textAlign={"left"}
      transition={"colors"}
      hoverBackground={"overlay"}
      focusOutline={"primary"}
    >
      {inner}
    </Button>
  ) : (
    <Link href={`/songs/${song.songId}/chart`} className={className}>
      {inner}
    </Link>
  );
}

export default SimilarSongRow;

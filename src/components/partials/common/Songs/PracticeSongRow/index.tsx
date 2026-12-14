import Link from "next/link";
import type { ElementId } from "@bpim/chart-detect";
import { ExternalLink } from "lucide-react";
import DifficultyBadge from "@/components/partials/common/Songs/DifficultyBadge";
import type { PracticeSong } from "@/types/songs/practice";
import { formatSection } from "@/utils/songs/chartElements";
import { buildTextageUrl } from "@/utils/songs/links";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";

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
      <Stack gap="sm" minWidth="0" grow>
        <Inline asChild align="center" gap="sm">
          <Text as="p" variant="strong">
            <Text as="span" variant="inherit" truncate>
              {song.title}
            </Text>
            {!onOpen && song.bpiSongId === null && (
              <ExternalLink
                className="h-3.5 w-3.5 shrink-0 text-bpim-muted"
                aria-label="textage で開く"
              />
            )}
          </Text>
        </Inline>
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
        {song.sections.length > 0 && (
          <Inline textSize="xs" gapX="md" gapY="xs" wrap align="center">
            <Text variant="inherit" color="muted">
              強い所
            </Text>
            {song.sections.slice(0, MAX_SECTIONS).map((s) => (
              <Text key={s.from} variant="inherit" color="text">
                {formatSection(s)}
              </Text>
            ))}
          </Inline>
        )}
      </Stack>
      {song.isMain && (
        <Text
          paddingX="sm"
          paddingY="micro"
          className="rounded bg-bpim-primary/20"
          variant="inherit"
          size="xs"
          weight="bold"
          color="primary"
          noShrink
        >
          主な要素
        </Text>
      )}
    </>
  );
  const className =
    "flex w-full items-center gap-3 rounded-lg border border-bpim-border bg-bpim-surface px-4 py-3 text-left transition-colors hover:bg-bpim-overlay/60 focus-visible:outline-2 focus-visible:outline-bpim-primary";
  const first = song.sections[0]?.from;
  return (
    <li>
      {onOpen ? (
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

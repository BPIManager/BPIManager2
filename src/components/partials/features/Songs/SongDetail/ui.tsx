import { useMemo } from "react";
import ElementBars from "@/components/partials/common/Songs/ElementBars";
import DifficultyBadge from "@/components/partials/common/Songs/DifficultyBadge";
import { buildTextageUrl, buildChartViewerUrl } from "@/utils/songs/links";
import type { SongElement } from "@/types/songs/songElements";
import type { SongListItem } from "@/types/songs/songInfo";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline, Grid } from "@/components/ui/complex/layout/layout";

// ---- helpers ----------------------------------------------------------------

function buildYouTubeUrl(song: SongListItem): string {
  const sanitizedTitle = song.title.replace(/-/g, "");
  const query = encodeURIComponent(`${sanitizedTitle} IIDX`);
  return `https://www.youtube.com/results?search_query=${query}`;
}

// ---- SongMetaCard -----------------------------------------------------------

interface SongMetaCardProps {
  song: SongListItem;
  /** 要素の強さ（読み込み中や、解析していない譜面では空） */
  elements: SongElement[];
}

function SongMetaCard({ song, elements }: SongMetaCardProps) {
  const textage1pUrl = useMemo(() => buildTextageUrl(song.textage, 1), [song]);
  const textage2pUrl = useMemo(() => buildTextageUrl(song.textage, 2), [song]);
  const chartViewerUrl = useMemo(
    () => buildChartViewerUrl(song.textage, song.difficulty),
    [song],
  );
  const youtubeUrl = useMemo(() => buildYouTubeUrl(song), [song]);

  return (
    <Stack
      gap="xl"
      radius="card"
      border="default"
      surface="base"
      padding="xl"
      rowAt="sm"
      rowAlign="start"
    >
      <Stack gap="lg" grow>
        <div>
          <Text variant="inherit" as="p" size="lg" weight="bold" color="text">
            {song.title}
          </Text>
          <Inline gap="md" wrap align="center" marginTop="sm">
            <DifficultyBadge
              difficulty={song.difficulty}
              level={song.difficultyLevel}
              size="md"
            />
            {textage1pUrl && textage2pUrl && (
              <Inline asChild inline align="stretch">
                <div className="rounded border border-bpim-border overflow-hidden">
                  <Text
                    href={textage1pUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    paddingX="md"
                    paddingY="micro"
                    hoverColor="text"
                    transition="colors"
                    className="bg-bpim-overlay/40 hover:bg-bpim-overlay border-r border-bpim-border"
                    variant="inherit"
                    as="a"
                    size="10px"
                    weight="bold"
                    color="muted"
                    tracking="widest"
                    transform="uppercase"
                  >
                    textage 1P
                  </Text>
                  <Text
                    href={textage2pUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    paddingX="md"
                    paddingY="micro"
                    hoverColor="text"
                    transition="colors"
                    className="bg-bpim-overlay/40 hover:bg-bpim-overlay"
                    variant="inherit"
                    as="a"
                    size="10px"
                    weight="bold"
                    color="muted"
                    tracking="widest"
                    transform="uppercase"
                  >
                    2P
                  </Text>
                </div>
              </Inline>
            )}
            {chartViewerUrl && (
              <Inline
                asChild
                inline
                align="center"
                gap="xs"
                paddingX="md"
                paddingY="micro"
                border="default"
              >
                <Text
                  href={chartViewerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  hoverColor="text"
                  transition="colors"
                  className="rounded bg-bpim-overlay/40 hover:bg-bpim-overlay"
                  variant="inherit"
                  as="a"
                  size="10px"
                  weight="bold"
                  color="muted"
                  tracking="widest"
                  transform="uppercase"
                >
                  Chart Viewer
                </Text>
              </Inline>
            )}
            <Inline
              asChild
              inline
              align="center"
              gap="xs"
              paddingX="md"
              paddingY="micro"
              border="default"
            >
              <Text
                href={youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                hoverColor="text"
                transition="colors"
                className="rounded bg-bpim-overlay/40 hover:bg-bpim-overlay"
                variant="inherit"
                as="a"
                size="10px"
                weight="bold"
                color="muted"
                tracking="widest"
                transform="uppercase"
              >
                YouTube
              </Text>
            </Inline>
          </Inline>
        </div>

        <Grid textSize="xs" gap="md" columns={2}>
          <div className="rounded-lg border border-bpim-border bg-bpim-overlay/40 px-3 py-2">
            <Text as="p" variant="eyebrow">
              Notes
            </Text>
            <Text
              variant="inherit"
              as="p"
              weight="bold"
              color="text"
              family="mono"
              marginTop="micro"
            >
              {song.notes}
            </Text>
          </div>
          <div className="rounded-lg border border-bpim-border bg-bpim-overlay/40 px-3 py-2">
            <Text as="p" variant="eyebrow">
              BPM
            </Text>
            <Text
              variant="inherit"
              as="p"
              weight="bold"
              color="text"
              family="mono"
              marginTop="micro"
            >
              {song.bpm}
            </Text>
          </div>
          {song.wrScore && (
            <div className="rounded-lg border border-bpim-border bg-bpim-overlay/40 px-3 py-2">
              <Text as="p" variant="eyebrow">
                WR Score
              </Text>
              <Text
                variant="inherit"
                as="p"
                weight="bold"
                color="text"
                family="mono"
                marginTop="micro"
              >
                {song.wrScore}
              </Text>
            </div>
          )}
          {song.kaidenAvg && (
            <div className="rounded-lg border border-bpim-border bg-bpim-overlay/40 px-3 py-2">
              <Text as="p" variant="eyebrow">
                皆伝平均
              </Text>
              <Text
                variant="inherit"
                as="p"
                weight="bold"
                color="text"
                family="mono"
                marginTop="micro"
              >
                {song.kaidenAvg}
              </Text>
            </div>
          )}
        </Grid>
      </Stack>

      <Stack asChild gap="md">
        <section className="w-full shrink-0 sm:w-96">
          <Text as="h3" variant="strong-small">
            楽曲内評価
          </Text>
          {song.elements ? (
            <ElementBars elements={elements} songId={song.songId} />
          ) : (
            <Text as="p" variant="supporting">
              この譜面はまだ解析していません
            </Text>
          )}
        </section>
      </Stack>
    </Stack>
  );
}

export default SongMetaCard;

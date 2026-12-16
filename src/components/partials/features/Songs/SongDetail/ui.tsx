import { useMemo } from "react";
import ElementBars from "@/components/partials/common/Songs/ElementBars";
import DifficultyBadge from "@/components/ui/complex/iidx/difficulty-badge/difficulty-badge";
import { buildTextageUrl, buildChartViewerUrl } from "@/utils/songs/links";
import type { SongElement } from "@/types/songs/songElements";
import type { SongListItem } from "@/types/songs/songInfo";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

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
    <Flex
      asChild
      p={4}
      direction={{ base: "col", sm: "row" }}
      gap={4}
      align={{ sm: "start" }}
    >
      <DashCard>
        <Flex flex={1} direction="col" gap={3}>
          <Flex direction="col" gap={1.5}>
            <Text as="p" textStyle="title" tone="default">
              {song.title}
            </Text>
            <Flex wrap="wrap" align="center" gap={2}>
              <DifficultyBadge
                difficulty={song.difficulty}
                level={song.difficultyLevel}
                size="md"
              />
              {textage1pUrl && textage2pUrl && (
                <Flex
                  inline
                  rounded
                  border
                  borderColor="bpim-border"
                  overflow="hidden"
                >
                  <Box
                    as="a"
                    href={textage1pUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    px={2}
                    py={0.5}
                    textStyle="label"
                    tone="muted"
                    bg="bpim-overlay/40"
                    transition="colors"
                    borderR
                    borderColor="bpim-border"
                    _hover={{ color: "bpim-text", bg: "bpim-overlay" }}
                  >
                    textage 1P
                  </Box>
                  <Box
                    as="a"
                    href={textage2pUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    px={2}
                    py={0.5}
                    textStyle="label"
                    tone="muted"
                    bg="bpim-overlay/40"
                    transition="colors"
                    _hover={{ color: "bpim-text", bg: "bpim-overlay" }}
                  >
                    2P
                  </Box>
                </Flex>
              )}
              {chartViewerUrl && (
                <Flex
                  as="a"
                  inline
                  href={chartViewerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  align="center"
                  gap={1}
                  rounded
                  px={2}
                  py={0.5}
                  textStyle="label"
                  tone="muted"
                  border
                  borderColor="bpim-border"
                  bg="bpim-overlay/40"
                  transition="colors"
                  _hover={{ color: "bpim-text", bg: "bpim-overlay" }}
                >
                  Chart Viewer
                </Flex>
              )}
              <Flex
                as="a"
                inline
                href={youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                align="center"
                gap={1}
                rounded
                px={2}
                py={0.5}
                textStyle="label"
                tone="muted"
                border
                borderColor="bpim-border"
                bg="bpim-overlay/40"
                transition="colors"
                _hover={{ color: "bpim-text", bg: "bpim-overlay" }}
              >
                YouTube
              </Flex>
            </Flex>
          </Flex>

          <Grid cols={2} gap={2} textStyle="body">
            <Flex
              direction="col"
              gap={0.5}
              rounded="lg"
              border
              borderColor="bpim-border"
              bg="bpim-overlay/40"
              px={3}
              py={2}
            >
              <Text as="p" textStyle="label" tone="muted">
                Notes
              </Text>
              <Text as="p" textStyle="strong" numeric tone="default">
                {song.notes}
              </Text>
            </Flex>
            <Flex
              direction="col"
              gap={0.5}
              rounded="lg"
              border
              borderColor="bpim-border"
              bg="bpim-overlay/40"
              px={3}
              py={2}
            >
              <Text as="p" textStyle="label" tone="muted">
                BPM
              </Text>
              <Text as="p" textStyle="strong" numeric tone="default">
                {song.bpm}
              </Text>
            </Flex>
            {song.wrScore && (
              <Flex
                direction="col"
                gap={0.5}
                rounded="lg"
                border
                borderColor="bpim-border"
                bg="bpim-overlay/40"
                px={3}
                py={2}
              >
                <Text as="p" textStyle="label" tone="muted">
                  WR Score
                </Text>
                <Text as="p" textStyle="strong" numeric tone="default">
                  {song.wrScore}
                </Text>
              </Flex>
            )}
            {song.kaidenAvg && (
              <Flex
                direction="col"
                gap={0.5}
                rounded="lg"
                border
                borderColor="bpim-border"
                bg="bpim-overlay/40"
                px={3}
                py={2}
              >
                <Text as="p" textStyle="label" tone="muted">
                  皆伝平均
                </Text>
                <Text as="p" textStyle="strong" numeric tone="default">
                  {song.kaidenAvg}
                </Text>
              </Flex>
            )}
          </Grid>
        </Flex>

        <Flex
          as="section"
          w={{ base: "full", sm: 96 }}
          shrink={0}
          direction="col"
          gap={2}
        >
          <Text as="h3" textStyle="bodyStrong" tone="default">
            楽曲内評価
          </Text>
          {song.elements ? (
            <ElementBars elements={elements} songId={song.songId} />
          ) : (
            <Text as="p" textStyle="body" tone="muted">
              この譜面はまだ解析していません
            </Text>
          )}
        </Flex>
      </DashCard>
    </Flex>
  );
}

export default SongMetaCard;

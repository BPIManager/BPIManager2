"use client";

import {
  DiffBadge,
  DjRankLabels,
  getLampClass,
} from "@/components/partials/common/Table/ui";
import { DIFF_COLORS as diffColors } from "@/constants/theme/difficultyColors";
import { SongWithScore } from "@/types/songs/score";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Text from "@/components/ui/complex/layout/box/text";

const diffShort: Record<string, string> = {
  BEGINNER: "B",
  NORMAL: "N",
  HYPER: "H",
  ANOTHER: "A",
  LEGGENDARIA: "L",
};
const diffColorAll: Record<string, string> = {
  ...diffColors,
  BEGINNER: "bg-green-800",
  NORMAL: "bg-blue-800",
};

export const AllSongItem = ({
  song,
  compareVersion,
  onClick,
}: {
  song: SongWithScore;
  compareVersion?: string;
  onClick: () => void;
}) => {
  const showCompare = compareVersion && compareVersion !== "none";
  const lampClass = getLampClass(song.clearState);
  const rate =
    song.exScore !== null
      ? ((song.exScore / (song.notes * 2)) * 100).toFixed(1)
      : null;

  return (
    <Swatch
      paint="track"
      shape="bar"
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
      position="relative"
      w="full"
      cursor="pointer"
      overflow="hidden"
    >
      <Box
        position="absolute"
        left={0}
        top={0}
        bottom={0}
        w={1}
        z={10}
        className={lampClass}
      />

      <Grid cols="[1fr_auto]">
        <Flex align="center" padL="lg" padR="md" padY="sm" minW={0}>
          <Flex direction="col" gap={0.5} w="full">
            <Text as="h3" textStyle="heading" tone="default" truncate>
              {song.title}
            </Text>
            <Box
              display={{ base: "flex", sm: "grid" }}
              align="center"
              gap={{ base: 1.5, sm: 2 }}
              cols={{ sm: "[32px_12px_70px_70px]" }}
            >
              <Flex
                w={8}
                h={4.5}
                shrink={0}
                align="center"
                justify="center"
                rounded="sm"
                bg={
                  !diffColorAll[song.difficulty] ? "bpim-surface-2" : undefined
                }
                className={diffColorAll[song.difficulty]}
              >
                <Text textStyle="bodyStrong" tone="onAccent">
                  {song.difficultyLevel}
                </Text>
              </Flex>
              <Text
                shrink={0}
                textStyle="bodyStrong"
                tone="muted"
                textAlign={{ sm: "center" }}
              >
                {diffShort[song.difficulty]}
              </Text>
              {song.exScore !== null && song.notes > 0 && (
                <DjRankLabels
                  exScore={Number(song.exScore)}
                  maxScore={song.notes * 2}
                />
              )}
            </Box>
          </Flex>
        </Flex>

        <Flex
          align="center"
          bg="bpim-bg/30"
          pad={{ base: "sm", lg: "lg" }}
          shrink={0}
        >
          <Flex align="end" gap={3} numeric>
            <Flex gap={0.5} direction="col" align="end" minW={12}>
              <Text textStyle="caption" tone="muted">
                EX
              </Text>
              <Text textStyle="heading" tone="default">
                {song.exScore !== null ? song.exScore : "---"}
              </Text>
              {showCompare && <DiffBadge diff={song.exDiff} />}
            </Flex>
            <Flex gap={0.5} direction="col" align="end" minW={10}>
              <Text textStyle="caption" tone="muted">
                Rate
              </Text>
              <Text
                textStyle="heading"
                tone={
                  song.missCount === 0
                    ? "success"
                    : song.missCount !== null
                      ? "danger"
                      : "subtle"
                }
              >
                <Text textStyle="heading" tone="default">
                  {rate}%
                </Text>
              </Text>
            </Flex>
          </Flex>
        </Flex>
      </Grid>
    </Swatch>
  );
};

export const AllSongList = ({
  songs,
  compareVersion,
  onSongSelect,
}: {
  songs: SongWithScore[];
  compareVersion?: string;
  onSongSelect: (s: SongWithScore) => void;
}) => (
  <Flex w="full" pad="sm" direction="col">
    {songs.map((song) => (
      <AllSongItem
        key={`${song.songId}-${song.difficulty}`}
        song={song}
        compareVersion={compareVersion}
        onClick={() => onSongSelect(song)}
      />
    ))}
  </Flex>
);

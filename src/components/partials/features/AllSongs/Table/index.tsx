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
    <Box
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
      mb={2}
      cursor="pointer"
      overflow="hidden"
      rounded="sm"
      bg="bpim-surface"
      transition="colors"
      duration={200}
      _hover={{ bg: "bpim-overlay" }}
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
        <Flex align="center" pl={4} pr={3} py={2} minW={0}>
          <Flex direction="col" gap={0.5} w="full">
            <Text
              as="h3"
              fontSize="sm"
              fontWeight="bold"
              color="bpim-text"
              truncate
              leading="tight"
            >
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
                <Text
                  fontSize="xs"
                  fontWeight="bold"
                  color="white"
                  leading="none"
                >
                  {song.difficultyLevel}
                </Text>
              </Flex>
              <Text
                shrink={0}
                fontSize="xs"
                fontWeight="bold"
                color="bpim-muted"
                leading="none"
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

        <Flex align="center" bg="bpim-bg/30" p={{ base: 2, lg: 4 }} shrink={0}>
          <Flex align="end" gap={3} fontFamily="mono">
            <Flex direction="col" align="end" minW={12}>
              <Text fontSize="2xs" color="bpim-muted" leading="none" mb={0.5}>
                EX
              </Text>
              <Text
                fontSize="sm"
                fontWeight="bold"
                color="bpim-text"
                leading="none"
              >
                {song.exScore !== null ? song.exScore : "---"}
              </Text>
              {showCompare && <DiffBadge diff={song.exDiff} />}
            </Flex>
            <Flex direction="col" align="end" minW={10}>
              <Text fontSize="2xs" color="bpim-muted" leading="none" mb={0.5}>
                Rate
              </Text>
              <Text
                fontSize="sm"
                fontWeight="bold"
                leading="none"
                color={
                  song.missCount === 0
                    ? "bpim-success"
                    : song.missCount !== null
                      ? "bpim-danger"
                      : "bpim-subtle"
                }
              >
                <Text
                  fontSize="sm"
                  fontWeight="bold"
                  color="bpim-text"
                  leading="none"
                >
                  {rate}%
                </Text>
              </Text>
            </Flex>
          </Flex>
        </Flex>
      </Grid>
    </Box>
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
  <Flex w="full" p={2} direction="col">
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

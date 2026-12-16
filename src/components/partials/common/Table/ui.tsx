import { SongWithScore } from "@/types/songs/score";
import { getDJRank } from "@/utils/songs/djRank";
import { RefObject } from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import { DIFF_COLORS as diffColors } from "@/constants/theme/difficultyColors";
import { clickableProps } from "@/utils/common/clickableProps";
import { SongGoalProgress } from "@/components/partials/common/OptimizerGoalCard/SongGoalProgress";
import SongTendencyBar from "@/components/partials/common/Songs/SongTendencyBar";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

export const getLampClass = (clearState: string | null | undefined) => {
  if (!clearState || clearState === "NO PLAY") return "bg-bpim-overlay";
  switch (clearState) {
    case "FAILED":
      return "bg-bpim-subtle";
    case "ASSIST CLEAR":
      return "bg-purple-500";
    case "EASY CLEAR":
      return "bg-green-500";
    case "CLEAR":
      return "bg-bpim-primary";
    case "HARD CLEAR":
      return "bg-bpim-danger";
    case "EX HARD CLEAR":
      return "bg-yellow-500";
    case "FULLCOMBO CLEAR":
      return "bg-gradient-to-b from-white to-yellow-400";
    default:
      return "bg-bpim-overlay";
  }
};

export const DiffBadge = ({
  diff,
  unit = "",
}: {
  diff: number | undefined;
  unit?: string;
}) => {
  if (diff === undefined || diff === null) return null;
  if (diff > 0) {
    return (
      <Flex
        as="span"
        align="center"
        gap={0.5}
        fontSize="2xs"
        fontWeight="bold"
        color="green-400"
        mt={0.5}
      >
        <Box as={TrendingUp} h={2.5} w={2.5} />+
        {unit === "bpi" ? diff.toFixed(2) : diff}
      </Flex>
    );
  }
  if (diff < 0) {
    return (
      <Flex
        as="span"
        align="center"
        gap={0.5}
        fontSize="2xs"
        fontWeight="bold"
        color="red-400"
        mt={0.5}
      >
        <Box as={TrendingDown} h={2.5} w={2.5} />
        {unit === "bpi" ? diff.toFixed(2) : diff}
      </Flex>
    );
  }
  return (
    <Flex
      as="span"
      align="center"
      gap={0.5}
      fontSize="2xs"
      fontWeight="bold"
      color="bpim-muted"
      mt={0.5}
    >
      <Box as={Minus} h={2.5} w={2.5} />0
    </Flex>
  );
};

/** 現在ランクからの超過分（例: AAA+12）と次ランクまでの不足分（例: MAX-34）を並べる */
export const DjRankLabels = ({
  exScore,
  maxScore,
}: {
  exScore: number;
  maxScore: number;
}) => (
  <>
    {(["current", "next"] as const).map((mode) => (
      <Text
        key={mode}
        fontSize={{ base: "2xs", "max-[380px]": "2xs" }}
        color="bpim-text"
        whitespace="nowrap"
        leading="none"
        fontFamily="mono"
        display={{ "max-[340px]": mode === "next" ? "hidden" : undefined }}
      >
        {getDJRank(exScore, maxScore, { mode, output: "label" })}
        <Text ml={0.5} color="bpim-muted">
          {getDJRank(exScore, maxScore, { mode, output: "value" })}
        </Text>
      </Text>
    ))}
  </>
);

const SongItem = ({
  song,
  compareVersion,
  onClick,
}: {
  song: SongWithScore;
  compareVersion?: string;
  onClick: () => void;
}) => {
  const { t } = useTranslation();
  const lampClass = getLampClass(song.clearState);
  const showCompare =
    compareVersion &&
    compareVersion !== "none" &&
    song.rival !== undefined &&
    song.rival !== null;

  const prevEx = showCompare ? song.rival?.exScore : null;
  const prevBpi = showCompare ? song.rival?.bpi : null;

  return (
    <Box
      {...clickableProps(onClick)}
      position="relative"
      w="full"
      mb={2}
      cursor="pointer"
      transition="colors"
      duration={200}
      overflow="hidden"
      rounded="sm"
      bg="bpim-surface"
      opacity={song.tendency && song.exScore === null ? 50 : undefined}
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
                bg={!diffColors[song.difficulty] ? "bpim-surface-2" : undefined}
                className={diffColors[song.difficulty]}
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
                {song.difficulty.charAt(0)}
              </Text>

              {song.exScore !== null && (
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
                fontSize={{ base: "sm", lg: "lg" }}
                fontWeight="bold"
                color="bpim-text"
                leading="none"
              >
                {song.exScore !== null ? song.exScore : "---"}
              </Text>
              {showCompare && (
                <Flex direction="col" align="end">
                  {prevEx !== null && prevEx !== undefined ? (
                    <>
                      <Text fontSize="2xs" color="bpim-muted" leading="none">
                        {t("table.prevLabel")}
                        {prevEx}
                      </Text>
                      <DiffBadge diff={song.exDiff} />
                    </>
                  ) : (
                    <Text fontSize="2xs" color="bpim-muted">
                      {t("table.prevLabel")}
                      {t("table.noData")}
                    </Text>
                  )}
                </Flex>
              )}
              {!showCompare && song.exDiff !== undefined && song.exDiff > 0 && (
                <Text
                  fontSize="2xs"
                  fontWeight="bold"
                  color="bpim-success"
                  mt={0.5}
                >
                  +{song.exDiff}
                </Text>
              )}
            </Flex>

            <Flex direction="col" align="end" minW={13}>
              <Text fontSize="2xs" color="bpim-muted" leading="none" mb={0.5}>
                BPI
              </Text>
              <Text
                fontSize={{ base: "sm", lg: "lg" }}
                fontWeight="bold"
                color="bpim-text"
                leading="none"
              >
                {song.bpi != null ? song.bpi.toFixed(2) : "---"}
              </Text>
              {showCompare && (
                <Flex direction="col" align="end">
                  {prevBpi !== null && prevBpi !== undefined ? (
                    <>
                      <Text fontSize="2xs" color="bpim-muted" leading="none">
                        {t("table.prevLabel")}
                        {prevBpi.toFixed(2)}
                      </Text>
                      <DiffBadge diff={song.bpiDiff} unit="bpi" />
                    </>
                  ) : (
                    <Text fontSize="2xs" color="bpim-muted">
                      {t("table.prevLabel")}
                      {t("table.noData")}
                    </Text>
                  )}
                </Flex>
              )}
              {!showCompare &&
                song.bpiDiff !== undefined &&
                song.bpiDiff > 0 && (
                  <Text
                    fontSize="2xs"
                    fontWeight="bold"
                    color="bpim-success"
                    mt={0.5}
                  >
                    +{song.bpiDiff.toFixed(2)}
                  </Text>
                )}
            </Flex>
          </Flex>
        </Flex>
      </Grid>

      {song.goal && <SongGoalProgress goal={song.goal} />}
      {song.tendency && (
        <SongTendencyBar tendency={song.tendency} exScore={song.exScore} />
      )}
    </Box>
  );
};

const SongList = ({
  songs,
  compareVersion,
  onSongSelect,
  listRef,
}: {
  songs: SongWithScore[];
  compareVersion?: string;
  onSongSelect: (s: SongWithScore) => void;
  listRef?: RefObject<HTMLDivElement | null>;
}) => {
  return (
    <Flex container w="full" p={2} direction="col" ref={listRef}>
      {songs.map((song) => (
        <SongItem
          key={`${song.songId}-${song.difficulty}-${song.areaId ?? ""}`}
          song={song}
          compareVersion={compareVersion}
          onClick={() => onSongSelect(song)}
        />
      ))}
    </Flex>
  );
};

export default SongList;

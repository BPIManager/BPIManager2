import { SongWithScore } from "@/types/songs/score";
import { getDJRank } from "@/utils/songs/djRank";
import { RefObject } from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import DifficultyChip from "@/components/ui/complex/iidx/difficulty-chip/difficulty-chip";
import { clickableProps } from "@/utils/common/clickableProps";
import { SongGoalProgress } from "@/components/partials/common/OptimizerGoalCard/SongGoalProgress";
import SongTendencyBar from "@/components/partials/common/Songs/SongTendencyBar";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";
import Surface from "@/components/ui/complex/layout/surface/surface";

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
        textStyle="label"
        tone="success"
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
        textStyle="label"
        tone="danger"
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
      textStyle="label"
      tone="muted"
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
        textStyle="caption"
        numeric
        tone="default"
        whitespace="nowrap"
        display={{ "max-[340px]": mode === "next" ? "hidden" : undefined }}
      >
        {getDJRank(exScore, maxScore, { mode, output: "label" })}
        <Text ml={0.5} tone="muted">
          {getDJRank(exScore, maxScore, { mode, output: "value" })}
        </Text>
      </Text>
    ))}
  </>
);

/** 右の列に出す値。BPI の無い☆10以下を含む一覧では rate（理論値に対する EX の割合）を出す */
export type SongListMetric = "bpi" | "rate";

const RateColumn = ({ song }: { song: SongWithScore }) => (
  <Flex gap={0.5} direction="col" align="end" minW={13}>
    <Text textStyle="caption" tone="muted">
      Rate
    </Text>
    <Text textStyle="heading" tone="default">
      {song.exScore !== null && song.notes > 0
        ? `${((song.exScore / (song.notes * 2)) * 100).toFixed(1)}%`
        : "---"}
    </Text>
  </Flex>
);

const SongItem = ({
  song,
  compareVersion,
  metric,
  onClick,
}: {
  song: SongWithScore;
  compareVersion?: string;
  metric: SongListMetric;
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
    <Surface
      {...clickableProps(onClick)}
      position="relative"
      w="full"
      cursor="pointer"
      overflow="hidden"
      variant="plain"
      interactive
      dim={song.tendency && song.exScore === null ? "medium" : undefined}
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
              <DifficultyChip difficulty={song.difficulty} shape="level">
                {song.difficultyLevel}
              </DifficultyChip>

              <Text
                shrink={0}
                textStyle="bodyStrong"
                tone="muted"
                textAlign={{ sm: "center" }}
              >
                {song.difficulty.charAt(0)}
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

        <Flex align="center" pad={{ base: "sm", lg: "lg" }} shrink={0}>
          <Flex align="end" gap={3} numeric>
            <Flex gap={0.5} direction="col" align="end" minW={12}>
              <Text textStyle="caption" tone="muted">
                EX
              </Text>
              <Text textStyle="heading" tone="default">
                {song.exScore !== null ? song.exScore : "---"}
              </Text>
              {showCompare && (
                <Flex direction="col" align="end">
                  {prevEx !== null && prevEx !== undefined ? (
                    <>
                      <Text textStyle="caption" tone="muted">
                        {t("table.prevLabel")}
                        {prevEx}
                      </Text>
                      <DiffBadge diff={song.exDiff} />
                    </>
                  ) : (
                    <Text textStyle="caption" tone="muted">
                      {t("table.prevLabel")}
                      {t("table.noData")}
                    </Text>
                  )}
                </Flex>
              )}
              {!showCompare && song.exDiff !== undefined && song.exDiff > 0 && (
                <Text textStyle="label" tone="success">
                  +{song.exDiff}
                </Text>
              )}
            </Flex>

            {metric === "rate" ? (
              <RateColumn song={song} />
            ) : (
              <Flex gap={0.5} direction="col" align="end" minW={13}>
                <Text textStyle="caption" tone="muted">
                  BPI
                </Text>
                <Text textStyle="heading" tone="default">
                  {song.bpi != null ? song.bpi.toFixed(2) : "---"}
                </Text>
                {showCompare && (
                  <Flex direction="col" align="end">
                    {prevBpi !== null && prevBpi !== undefined ? (
                      <>
                        <Text textStyle="caption" tone="muted">
                          {t("table.prevLabel")}
                          {prevBpi.toFixed(2)}
                        </Text>
                        <DiffBadge diff={song.bpiDiff} unit="bpi" />
                      </>
                    ) : (
                      <Text textStyle="caption" tone="muted">
                        {t("table.prevLabel")}
                        {t("table.noData")}
                      </Text>
                    )}
                  </Flex>
                )}
                {!showCompare &&
                  song.bpiDiff !== undefined &&
                  song.bpiDiff > 0 && (
                    <Text textStyle="label" tone="success">
                      +{song.bpiDiff.toFixed(2)}
                    </Text>
                  )}
              </Flex>
            )}
          </Flex>
        </Flex>
      </Grid>

      {song.goal && <SongGoalProgress goal={song.goal} />}
      {song.tendency && (
        <SongTendencyBar tendency={song.tendency} exScore={song.exScore} />
      )}
    </Surface>
  );
};

const SongList = ({
  songs,
  compareVersion,
  metric = "bpi",
  onSongSelect,
  listRef,
}: {
  songs: SongWithScore[];
  compareVersion?: string;
  metric?: SongListMetric;
  onSongSelect: (s: SongWithScore) => void;
  listRef?: RefObject<HTMLDivElement | null>;
}) => {
  return (
    <Flex container w="full" pad="sm" direction="col" gap={2} ref={listRef}>
      {songs.map((song) => (
        <SongItem
          key={`${song.songId}-${song.difficulty}-${song.areaId ?? ""}`}
          song={song}
          compareVersion={compareVersion}
          metric={metric}
          onClick={() => onSongSelect(song)}
        />
      ))}
    </Flex>
  );
};

export default SongList;

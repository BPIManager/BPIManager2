import HelpTooltip from "@/components/ui/complex/feedback/help-tooltip/help-tooltip";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { DIFF_COLORS as diffColors } from "@/constants/theme/difficultyColors";
import { useTranslation } from "@/hooks/common/useTranslation";
import type {
  RadarGrowthSong,
  RadarGrowthSongScore,
} from "@/types/logs/radarGrowth";
import EmptyState from "@/components/ui/complex/feedback/empty-state/empty-state";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

const formatImpact = (v: number) => `${v > 0 ? "+" : ""}${v.toFixed(2)}`;

const ScoreCell = ({
  score,
  isNew,
}: {
  score: RadarGrowthSongScore | null;
  isNew?: boolean;
}) => {
  const { t } = useTranslation();
  if (!score) {
    return (
      <Text
        fontFamily="mono"
        fontSize="2xs"
        fontWeight="bold"
        color="bpim-subtle"
      >
        {isNew ? t("logs.detail.radarGrowth.songs.new") : "-"}
      </Text>
    );
  }
  return (
    <Flex direction="col" align="end" fontFamily="mono">
      <Text fontSize="sm" fontWeight="bold" leading="tight" color="bpim-text">
        {score.exScore}
      </Text>
      <Text fontSize="2xs" leading="none" color="bpim-muted">
        {score.bpi !== null ? score.bpi.toFixed(2) : "-"}
      </Text>
    </Flex>
  );
};

const SongRow = ({ song }: { song: RadarGrowthSong }) => (
  <Grid
    cols="[minmax(0,1fr)_4.5rem_4.5rem_4.5rem]"
    align="center"
    gap={3}
    borderB
    borderColor="bpim-border"
    px={3}
    py={2}
  >
    <Flex minW={0} direction="col" gap={0.5}>
      <Text truncate fontSize="sm" fontWeight="bold" color="bpim-text">
        {song.title}
      </Text>
      <Flex
        asChild
        h={3.5}
        w="fit"
        align="center"
        rounded="sm"
        borderStyle="none"
        px={1}
        fontSize="2xs"
        color="white"
        bg={
          !diffColors[song.difficulty as keyof typeof diffColors]
            ? "bpim-surface-2"
            : undefined
        }
      >
        <Badge
          className={diffColors[song.difficulty as keyof typeof diffColors]}
        >
          {String(song.difficulty ?? "")
            .charAt(0)
            .toUpperCase()}
        </Badge>
      </Flex>
    </Flex>
    <Flex justify="end">
      <ScoreCell score={song.before} isNew />
    </Flex>
    <Flex justify="end">
      <ScoreCell score={song.after} />
    </Flex>
    <Text
      textAlign="right"
      fontFamily="mono"
      fontSize="sm"
      fontWeight="bold"
      color={
        song.impact === 0
          ? "bpim-subtle"
          : song.impact < 0
            ? "bpim-danger"
            : song.impact > 0
              ? "bpim-success"
              : undefined
      }
    >
      {formatImpact(song.impact)}
    </Text>
  </Grid>
);

export const SongsTable = ({
  songs,
  isLoading,
}: {
  songs: RadarGrowthSong[];
  isLoading: boolean;
}) => {
  const { t } = useTranslation();
  return (
    <Flex
      maxH="[60dvh]"
      direction="col"
      overflowY="auto"
      rounded="lg"
      border
      borderColor="bpim-border"
    >
      <Grid
        position="sticky"
        top={0}
        z={10}
        cols="[minmax(0,1fr)_4.5rem_4.5rem_4.5rem]"
        align="center"
        gap={3}
        borderB
        borderColor="bpim-border"
        bg="bpim-surface-2"
        px={3}
        py={2}
        fontSize="2xs"
        fontWeight="bold"
        color="bpim-muted"
      >
        <span>{t("logs.detail.radarGrowth.songs.song")}</span>
        <Text textAlign="right">{t("logs.detail.radarGrowth.before")}</Text>
        <Text textAlign="right">{t("logs.detail.radarGrowth.after")}</Text>
        <Flex as="span" align="center" justify="end" gap={2}>
          {t("logs.detail.radarGrowth.songs.impact")}
          <HelpTooltip align="right">
            {t("logs.detail.radarGrowth.songs.impactHelp")}
          </HelpTooltip>
        </Flex>
      </Grid>
      {isLoading ? (
        <Flex direction="col" gap={2} p={3}>
          {[...Array(5)].map((_, i) => (
            <Box asChild key={i} h={10} w="full">
              <Skeleton />
            </Box>
          ))}
        </Flex>
      ) : songs.length === 0 ? (
        <EmptyState
          size="compact"
          title={t("logs.detail.radarGrowth.songs.empty")}
        />
      ) : (
        songs.map((song) => (
          <SongRow key={`${song.songId}-${song.difficulty}`} song={song} />
        ))
      )}
    </Flex>
  );
};

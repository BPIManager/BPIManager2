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
import Surface from "@/components/ui/complex/layout/surface/surface";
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
      <Text textStyle="label" numeric tone="subtle">
        {isNew ? t("logs.detail.radarGrowth.songs.new") : "-"}
      </Text>
    );
  }
  return (
    <Flex direction="col" align="end" numeric>
      <Text textStyle="heading" tone="default">
        {score.exScore}
      </Text>
      <Text textStyle="caption" tone="muted">
        {score.bpi !== null ? score.bpi.toFixed(2) : "-"}
      </Text>
    </Flex>
  );
};

const SongRow = ({ song }: { song: RadarGrowthSong }) => (
  <Surface
    display="grid"
    variant="divided"
    padding="sm"
    cols="[minmax(0,1fr)_4.5rem_4.5rem_4.5rem]"
    align="center"
    gap={3}
  >
    <Flex minW={0} direction="col" gap={0.5}>
      <Text truncate textStyle="heading" tone="default">
        {song.title}
      </Text>
      <Flex
        asChild
        h={3.5}
        w="fit"
        align="center"
        rounded="sm"
        borderStyle="none"
        padX="xs"
        textStyle="caption"
        tone="onAccent"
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
      textStyle="heading"
      numeric
      tone={
        song.impact === 0
          ? "subtle"
          : song.impact < 0
            ? "danger"
            : song.impact > 0
              ? "success"
              : undefined
      }
    >
      {formatImpact(song.impact)}
    </Text>
  </Surface>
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
    <Surface
      display="flex"
      variant="outline"
      maxH="[60dvh]"
      direction="col"
      overflowY="auto"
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
        padX="md"
        padY="sm"
        textStyle="label"
        tone="muted"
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
        <Flex direction="col" gap={2} pad="md">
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
    </Surface>
  );
};

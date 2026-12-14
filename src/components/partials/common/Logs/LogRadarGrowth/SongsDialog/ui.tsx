import HelpTooltip from "@/components/ui/help-tooltip";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { DIFF_COLORS as diffColors } from "@/constants/theme/difficultyColors";
import { useTranslation } from "@/hooks/common/useTranslation";
import { cn } from "@/lib/utils";
import type {
  RadarGrowthSong,
  RadarGrowthSongScore,
} from "@/types/logs/radarGrowth";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Grid, Inline } from "@/components/ui/complex/layout/layout";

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
        variant="inherit"
        size="10px"
        weight="bold"
        color="subtle"
        family="mono"
      >
        {isNew ? t("logs.detail.radarGrowth.songs.new") : "-"}
      </Text>
    );
  }
  return (
    <Stack textFamily="mono" gap="none" align="end">
      <Text variant="strong" leading="tight">
        {score.exScore}
      </Text>
      <Text variant="caption" leading="none">
        {score.bpi !== null ? score.bpi.toFixed(2) : "-"}
      </Text>
    </Stack>
  );
};

const SongRow = ({ song }: { song: RadarGrowthSong }) => (
  <Grid
    borderSide="bottom"
    templateColumns="rank-growth"
    gap="lg"
    align="center"
    border="default"
    paddingX="lg"
    paddingY="md"
  >
    <Stack gap="micro" minWidth="0">
      <Text variant="strong" tracking="tight" truncate>
        {song.title}
      </Text>
      <Badge
        className={cn(
          "flex h-3.5 w-fit items-center rounded-sm border-none px-1 text-[9px] text-white",
          diffColors[song.difficulty ?? ""] || "bg-bpim-surface-2",
        )}
      >
        {String(song.difficulty ?? "")
          .charAt(0)
          .toUpperCase()}
      </Badge>
    </Stack>
    <Inline gap="none" align="stretch" justify="end">
      <ScoreCell score={song.before} isNew />
    </Inline>
    <Inline gap="none" align="stretch" justify="end">
      <ScoreCell score={song.after} />
    </Inline>
    <Text
      variant="inherit"
      as="span"
      className={cn(
        "text-right font-mono text-sm font-bold",
        song.impact > 0 && "text-bpim-success",
        song.impact < 0 && "text-bpim-danger",
        song.impact === 0 && "text-bpim-subtle",
      )}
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
    <Stack maxHeight="60dvh" gap="none" scrollable radius="lg" border="default">
      <Grid
        position="sticky"
        borderSide="bottom"
        textSize="10px"
        top="0"
        zIndex="10"
        templateColumns="rank-growth"
        textWeight="bold"
        textTransform="uppercase"
        foreground="muted"
        gap="lg"
        align="center"
        border="default"
        surface="raised"
        paddingX="lg"
        paddingY="md"
      >
        <span>{t("logs.detail.radarGrowth.songs.song")}</span>
        <Text variant="inherit" align="right">
          {t("logs.detail.radarGrowth.before")}
        </Text>
        <Text variant="inherit" align="right">
          {t("logs.detail.radarGrowth.after")}
        </Text>
        <Inline asChild gap="md" align="center" justify="end">
          <span>
            {t("logs.detail.radarGrowth.songs.impact")}
            <HelpTooltip align="right">
              {t("logs.detail.radarGrowth.songs.impactHelp")}
            </HelpTooltip>
          </span>
        </Inline>
      </Grid>
      {isLoading ? (
        <Stack gap="md" padding="lg">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </Stack>
      ) : songs.length === 0 ? (
        <Text padding="3xl" as="p" variant="muted" align="center">
          {t("logs.detail.radarGrowth.songs.empty")}
        </Text>
      ) : (
        songs.map((song) => (
          <SongRow key={`${song.songId}-${song.difficulty}`} song={song} />
        ))
      )}
    </Stack>
  );
};

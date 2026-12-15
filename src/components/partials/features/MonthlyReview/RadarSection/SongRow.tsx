import type { TopSongImproved } from "@/types/stats/monthlyReview";
import DifficultyBadge from "@/components/ui/complex/value/difficulty-badge";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

function SongRow({
  rank,
  song,
  accent,
  delay,
}: {
  rank: number;
  song: TopSongImproved;
  accent: string;
  delay: number;
}) {
  return (
    <Stack
      style={{
        background: "rgba(255,255,255,0.06)",
        border: "1px solid rgba(255,255,255,0.1)",
        animation: `radarRow 0.4s ease-out ${delay}s both`,
      }}
      gap="xs"
      radius="card"
      paddingX="xl"
      paddingY="lg"
    >
      <Inline gap="md" align="center">
        <Text
          width="5"
          style={{ color: rank <= 3 ? accent : "rgba(255,255,255,0.3)" }}
          variant="inherit"
          size="xs"
          weight="black"
          align="right"
          noShrink
          tabular
        >
          {rank}
        </Text>
        <DifficultyBadge difficulty={song.difficulty} variant="tinted" />
        <Text
          grow
          style={{ color: "rgba(255,255,255,0.92)", wordBreak: "break-all" }}
          variant="inherit"
          size="sm"
          weight="bold"
          leading="snug"
        >
          {song.title}
        </Text>
      </Inline>
      <Inline paddingLeft="7" gap="sm" align="center">
        <Text
          style={{ color: "rgba(255,255,255,0.45)" }}
          variant="inherit"
          size="xs"
          family="mono"
          tabular
        >
          {song.bpiBefore.toFixed(2)}
        </Text>
        <Text
          style={{ color: "rgba(255,255,255,0.25)" }}
          variant="inherit"
          size="xs"
        >
          →
        </Text>
        <Text
          style={{ color: accent }}
          variant="inherit"
          size="sm"
          weight="bold"
          family="mono"
          tabular
        >
          {song.bpiAfter.toFixed(2)}
        </Text>
        <Text
          style={{ color: `${accent}dd` }}
          variant="inherit"
          size="xs"
          weight="bold"
          marginStart="xs"
        >
          +{song.diff.toFixed(2)}
        </Text>
      </Inline>
    </Stack>
  );
}

export default SongRow;

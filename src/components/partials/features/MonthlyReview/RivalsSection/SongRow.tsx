import type { RivalSongHighlight } from "@/types/stats/monthlyReview";
import DifficultyBadge from "@/components/ui/complex/value/difficulty-badge";
import { Inline } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

const SongRow = ({
  song,
  delay,
}: {
  song: RivalSongHighlight;
  delay: number;
}) => (
  <Inline
    style={{ animation: `songIn 0.4s ease-out ${delay}s both` }}
    gap="md"
    align="center"
  >
    <DifficultyBadge difficulty={song.difficulty} variant="tinted" />
    <Text
      grow
      style={{ color: "rgba(255,255,255,0.6)" }}
      variant="inherit"
      size="xs"
      truncate
    >
      {song.title}
    </Text>
    <Text
      style={{ color: "rgba(255,255,255,0.5)" }}
      variant="inherit"
      size="xs"
      family="mono"
      noShrink
      tabular
    >
      {song.userExScore}
    </Text>
    <Text
      style={{ color: "rgba(255,255,255,0.2)" }}
      variant="inherit"
      size="9px"
      noShrink
    >
      vs
    </Text>
    <Text
      style={{ color: "rgba(255,255,255,0.35)" }}
      variant="inherit"
      size="xs"
      family="mono"
      noShrink
      tabular
    >
      {song.rivalExScore}
    </Text>
    <Text
      as="span"
      variant="strong-small"
      noShrink
      family="mono"
      color="emerald-400"
    >
      +{song.margin}
    </Text>
  </Inline>
);

export default SongRow;

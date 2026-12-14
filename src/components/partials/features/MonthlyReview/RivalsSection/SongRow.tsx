import type { RivalSongHighlight } from "@/types/stats/monthlyReview";
import { DIFF_COLORS, DIFF_LABELS } from "./constants";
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
    <Text
      paddingX="xs"
      paddingY="micro"
      className="rounded"
      style={{
        background: `${DIFF_COLORS[song.difficulty] ?? "#94a3b8"}22`,
        color: DIFF_COLORS[song.difficulty] ?? "#94a3b8",
      }}
      variant="inherit"
      size="9px"
      weight="black"
      noShrink
    >
      {DIFF_LABELS[song.difficulty] ?? song.difficulty}
    </Text>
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
      size="10px"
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
      size="10px"
      family="mono"
      noShrink
      tabular
    >
      {song.rivalExScore}
    </Text>
    <Text
      as="span"
      variant="inherit"
      noShrink
      family="mono"
      size="10px"
      weight="bold"
      color="emerald-400"
    >
      +{song.margin}
    </Text>
  </Inline>
);

export default SongRow;

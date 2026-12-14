import { useState } from "react";
import type { TopSong } from "@/types/stats/monthlyReview";
import { useTranslation } from "@/hooks/common/useTranslation";
import { ChevronDown } from "lucide-react";
import { DIFF_COLORS, DIFF_LABELS, PAGE, ScoreSubline } from "./_shared";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";
import Text from "@/components/ui/complex/typography/text";

function BpiSongRow({
  rank,
  song,
  accent,
  delay,
}: {
  rank: number;
  song: TopSong;
  accent: string;
  delay: number;
}) {
  const diffColor = DIFF_COLORS[song.difficulty] ?? "#94a3b8";
  return (
    <Stack
      style={{
        background: "rgba(255,255,255,0.06)",
        border: "1px solid rgba(255,255,255,0.1)",
        animation: `rowIn 0.4s ease-out ${delay}s both`,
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
        <Text
          paddingX="sm"
          paddingY="micro"
          className="rounded"
          style={{ background: `${diffColor}33`, color: diffColor }}
          variant="inherit"
          size="9px"
          weight="black"
          noShrink
        >
          {DIFF_LABELS[song.difficulty] ?? song.difficulty}
        </Text>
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
        <Text
          style={{ color: accent }}
          variant="inherit"
          size="sm"
          weight="bold"
          family="mono"
          noShrink
          tabular
        >
          {song.bpi.toFixed(2)}
        </Text>
      </Inline>
      <ScoreSubline song={song} accent={accent} />
    </Stack>
  );
}

export function BpiRankedList({
  title,
  icon,
  accent,
  songs,
  inView,
  colDelay,
}: {
  title: string;
  icon: React.ReactNode;
  accent: string;
  songs: TopSong[];
  inView: boolean;
  colDelay: number;
}) {
  const [visible, setVisible] = useState(PAGE);
  const { t } = useTranslation();
  return (
    <Stack gap="lg" minWidth="0" grow>
      <Inline
        style={{
          animation: inView
            ? `titleIn 0.6s ease-out ${colDelay}s both`
            : "none",
        }}
        gap="md"
        align="center"
      >
        <span style={{ color: accent }}>{icon}</span>
        <Text
          style={{ color: accent }}
          variant="inherit"
          size="xs"
          weight="bold"
          tracking="widest"
          transform="uppercase"
        >
          {title}
        </Text>
      </Inline>
      <Stack gap="md">
        {songs.slice(0, visible).map((s, i) => (
          <BpiSongRow
            key={s.songId}
            rank={i + 1}
            song={s}
            accent={accent}
            delay={inView ? colDelay + i * 0.04 : 0}
          />
        ))}
      </Stack>
      {visible < songs.length && (
        <Button
          variant="unstyled"
          onClick={() => setVisible((v) => v + PAGE)}
          textSize="xs"
          transition="colors"
          display="flex"
          align="center"
          justify="center"
          gap="xs"
          paddingY="md"
          style={{
            color: `${accent}99`,
            border: `1px dashed ${accent}33`,
            animation: inView
              ? `moreIn 0.4s ease-out ${colDelay + 0.25}s both`
              : "none",
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.background = `${accent}0d`)
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.background = "transparent")
          }
          weight="bold"
        >
          <ChevronDown className="h-3.5 w-3.5" />
          {t("monthlyReview.seeMore")} ({songs.length - visible})
        </Button>
      )}
    </Stack>
  );
}

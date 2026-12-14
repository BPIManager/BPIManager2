import { useState } from "react";
import type { TopSongImproved } from "@/types/stats/monthlyReview";
import { useTranslation } from "@/hooks/common/useTranslation";
import { ChevronDown } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { DIFF_COLORS, DIFF_LABELS, PAGE, ScoreSubline } from "./_shared";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";
import Text from "@/components/ui/complex/typography/text";

function ImprovedSongRow({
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
        <Stack gap="none" align="end" noShrink>
          <Inline gap="xs" align="center">
            <Text
              style={{ color: "rgba(255,255,255,0.4)" }}
              variant="inherit"
              size="xs"
              family="mono"
              tabular
            >
              {song.bpiBefore.toFixed(2)}
            </Text>
            <span style={{ color: "rgba(255,255,255,0.2)", fontSize: 10 }}>
              →
            </span>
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
          </Inline>
          <Text
            style={{ color: `${accent}dd` }}
            variant="inherit"
            size="xs"
            weight="bold"
            family="mono"
            tabular
          >
            +{song.diff.toFixed(2)}
          </Text>
        </Stack>
      </Inline>
      <ScoreSubline song={song} accent={accent} />
    </Stack>
  );
}

function ImprovedRankedListSkeleton() {
  return (
    <Stack gap="md">
      {Array.from({ length: 3 }, (_, i) => (
        <Skeleton key={i} className="h-16 w-full rounded-xl" />
      ))}
    </Stack>
  );
}

export function ImprovedRankedList({
  title,
  icon,
  accent,
  songs,
  inView,
  colDelay,
  configSlot,
  isComparing,
  emptyMessage,
}: {
  title: string;
  icon: React.ReactNode;
  accent: string;
  songs: TopSongImproved[];
  inView: boolean;
  colDelay: number;
  configSlot?: React.ReactNode;
  isComparing?: boolean;
  emptyMessage?: string;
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
        {configSlot}
      </Inline>
      {isComparing ? (
        <ImprovedRankedListSkeleton />
      ) : songs.length === 0 && emptyMessage ? (
        <Text
          paddingX="xl"
          paddingY="3xl"
          className="rounded-xl"
          style={{
            background: "rgba(255,255,255,0.04)",
            border: "1px dashed rgba(255,255,255,0.12)",
            color: "rgba(255,255,255,0.4)",
          }}
          variant="inherit"
          as="p"
          size="xs"
          align="center"
          leading="relaxed"
        >
          {emptyMessage}
        </Text>
      ) : (
        <Stack gap="md">
          {songs.slice(0, visible).map((s, i) => (
            <ImprovedSongRow
              key={s.songId}
              rank={i + 1}
              song={s}
              accent={accent}
              delay={inView ? colDelay + i * 0.04 : 0}
            />
          ))}
        </Stack>
      )}
      {!isComparing && visible < songs.length && (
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

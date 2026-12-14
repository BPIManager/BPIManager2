import type { ReactNode } from "react";
import { CLEAR_LAMP_COLORS } from "@/constants/theme/clearLampColors";
import { DIFFICULTY_BADGE_COLORS } from "@/constants/theme/difficultyColors";
import { cn } from "@/lib/utils";
import { clickableProps } from "@/utils/common/clickableProps";
import { getDJRank } from "@/utils/songs/djRank";
import Text from "@/components/ui/complex/typography/text";
import { Grid, Inline, Stack } from "@/components/ui/complex/layout/layout";

interface ScoreRowIdentity {
  title: string;
  difficulty: string;
  difficultyLevel: number;
  clearState: string | null;
  exScore: number | null;
  notes: number;
}

export default function ScoreRowFrame({
  song,
  onSelect,
  scores,
  details,
  unplayedTendency,
}: {
  song: ScoreRowIdentity;
  onSelect: () => void;
  scores: ReactNode;
  details?: ReactNode;
  unplayedTendency?: boolean;
}) {
  const { title, difficulty, difficultyLevel, clearState, exScore, notes } =
    song;
  const lamp =
    CLEAR_LAMP_COLORS[clearState ?? "NO PLAY"] ?? CLEAR_LAMP_COLORS["NO PLAY"];

  return (
    <div
      {...clickableProps(onSelect)}
      className={cn(
        "relative w-full cursor-pointer overflow-hidden rounded-sm bg-bpim-surface transition-colors duration-200 hover:bg-bpim-overlay focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bpim-primary",
        unplayedTendency && "opacity-50",
      )}
    >
      <div
        className={cn("absolute inset-y-0 left-0 z-10 w-1", lamp)}
        role="img"
        aria-label={clearState ?? "NO PLAY"}
      />
      <Grid templateColumns="auto-row" gap="none">
        <Inline
          paddingRight="lg"
          paddingLeft="xl"
          gap="none"
          align="center"
          minWidth="0"
          paddingY="md"
        >
          <Stack gap="micro" fullWidth>
            <Text as="h3" variant="strong" leading="tight" truncate>
              {title}
            </Text>
            <Inline
              smDisplay="grid"
              smTemplateColumns="score-row"
              gap="sm"
              align="center"
              smGap="md"
            >
              <Text
                variant="inherit"
                as="span"
                className={cn(
                  "flex h-4.5 w-8 shrink-0 items-center justify-center rounded-sm text-[11px] leading-none font-bold text-white",
                  DIFFICULTY_BADGE_COLORS[difficulty.toUpperCase()] ??
                    "bg-bpim-surface-2",
                )}
              >
                {difficultyLevel}
              </Text>
              <Text
                title={difficulty}
                className="sm:text-center"
                variant="muted-strong-small"
                leading="none"
                noShrink
              >
                {difficulty.charAt(0).toUpperCase()}
              </Text>
              {exScore !== null &&
                notes > 0 &&
                (["current", "next"] as const).map((mode) => (
                  <Text
                    variant="inherit"
                    as="span"
                    key={mode}
                    className={cn(
                      "font-mono text-[10px] leading-none whitespace-nowrap text-bpim-text max-[380px]:text-[9px]",
                      mode === "next" && "max-[340px]:hidden",
                    )}
                  >
                    {getDJRank(exScore, notes * 2, { mode, output: "label" })}
                    <Text variant="inherit" color="muted" marginStart="micro">
                      {getDJRank(exScore, notes * 2, { mode, output: "value" })}
                    </Text>
                  </Text>
                ))}
            </Inline>
          </Stack>
        </Inline>
        <Inline
          lgPadding="xl"
          background="background-soft-30"
          gap="none"
          align="center"
          noShrink
          padding="md"
        >
          <Inline textFamily="mono" gap="lg" align="end">
            {scores}
          </Inline>
        </Inline>
      </Grid>
      {details}
    </div>
  );
}

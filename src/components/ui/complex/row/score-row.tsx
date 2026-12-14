import type { ReactNode } from "react";
import type { SongWithScore } from "@/types/songs/score";
import ScoreDelta from "@/components/ui/complex/value/score-delta";
import ScoreRowFrame from "./score-row-frame";
import Text from "@/components/ui/complex/typography/text";
import { Stack } from "@/components/ui/complex/layout/layout";

export interface ScoreRowProps {
  song: SongWithScore;
  comparison?: { previousLabel: string; missingLabel: string };
  onSelect: () => void;
  details?: ReactNode;
  mode?: "bpi" | "rate";
  comparing?: boolean;
}

export default function ScoreRow({
  song,
  comparison,
  onSelect,
  details,
  mode = "bpi",
  comparing = false,
}: ScoreRowProps) {
  const { exScore, bpi, exDiff, bpiDiff, rival } = song;
  const previous = comparison && rival ? comparison : undefined;
  const rate =
    exScore !== null && song.notes > 0
      ? `${((exScore / (song.notes * 2)) * 100).toFixed(1)}%`
      : "---";

  return (
    <ScoreRowFrame
      song={song}
      onSelect={onSelect}
      details={details}
      unplayedTendency={mode === "bpi" && !!song.tendency && exScore === null}
      scores={
        <>
          <Stack minWidth="12" gap="none" align="end">
            <Text variant="caption" leading="none" marginBottom="micro">
              EX
            </Text>
            <Text
              variant="inherit"
              as="span"
              className={
                mode === "bpi"
                  ? "text-sm leading-none font-bold text-bpim-text lg:text-lg"
                  : "text-sm leading-none font-bold text-bpim-text"
              }
            >
              {exScore ?? "---"}
            </Text>
            {mode === "bpi" ? (
              <ScoreComparison
                previous={previous}
                value={rival?.exScore ?? null}
                change={exDiff}
                unit="ex"
              />
            ) : (
              comparing &&
              exDiff !== undefined && <ScoreDelta value={exDiff} unit="ex" />
            )}
          </Stack>
          <Stack minWidth="13" gap="none" align="end">
            <Text variant="caption" leading="none" marginBottom="micro">
              {mode === "bpi" ? "BPI" : "RATE"}
            </Text>
            <Text
              variant="inherit"
              as="span"
              className={
                mode === "bpi"
                  ? "text-sm leading-none font-bold text-bpim-text lg:text-lg"
                  : "text-sm leading-none font-bold text-bpim-text"
              }
            >
              {mode === "bpi" ? (bpi?.toFixed(2) ?? "---") : rate}
            </Text>
            {mode === "bpi" && (
              <ScoreComparison
                previous={previous}
                value={rival?.bpi?.toFixed(2) ?? null}
                change={bpiDiff}
                unit="bpi"
              />
            )}
          </Stack>
        </>
      }
    />
  );
}

function ScoreComparison({
  previous,
  value,
  change,
  unit,
}: {
  previous: ScoreRowProps["comparison"];
  value: string | number | null;
  change: number | undefined;
  unit: "ex" | "bpi";
}) {
  if (!previous) {
    if (change === undefined || change <= 0) return null;
    return (
      <Text
        variant="inherit"
        size="10px"
        weight="bold"
        color="success"
        marginTop="micro"
      >
        +{unit === "bpi" ? change.toFixed(2) : change}
      </Text>
    );
  }

  return (
    <Stack gap="none" align="end">
      <Text variant="inherit" size="9px" color="muted" leading="none">
        {previous.previousLabel}
        {value ?? previous.missingLabel}
      </Text>
      {value !== null && change !== undefined && (
        <ScoreDelta value={change} unit={unit} />
      )}
    </Stack>
  );
}

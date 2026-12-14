import type { ReactNode } from "react";
import type { SongWithScore } from "@/types/songs/score";
import ScoreDelta from "@/components/ui/complex/value/score-delta";
import ScoreRowFrame from "./score-row-frame";

export interface ScoreRowProps {
  song: SongWithScore;
  comparison?: { previousLabel: string; missingLabel: string };
  onSelect: () => void;
  details?: ReactNode;
  mode?: "bpi" | "rate";
  comparing?: boolean;
}

export default function ScoreRow({ song, comparison, onSelect, details, mode = "bpi", comparing = false }: ScoreRowProps) {
  const { exScore, bpi, exDiff, bpiDiff, rival } = song;
  const previous = comparison && rival ? comparison : undefined;
  const rate = exScore !== null && song.notes > 0 ? `${((exScore / (song.notes * 2)) * 100).toFixed(1)}%` : "---";

  return (
    <ScoreRowFrame
      song={song}
      onSelect={onSelect}
      details={details}
      unplayedTendency={mode === "bpi" && !!song.tendency && exScore === null}
      scores={
        <>
          <div className="flex min-w-12 flex-col items-end">
            <span className="mb-0.5 text-[10px] leading-none text-bpim-muted">EX</span>
            <span className={mode === "bpi" ? "text-sm leading-none font-bold text-bpim-text lg:text-lg" : "text-sm leading-none font-bold text-bpim-text"}>{exScore ?? "---"}</span>
            {mode === "bpi" ? <ScoreComparison
              previous={previous}
              value={rival?.exScore ?? null}
              change={exDiff}
              unit="ex"
            /> : comparing && exDiff !== undefined && <ScoreDelta value={exDiff} unit="ex" />}
          </div>
          <div className="flex min-w-13 flex-col items-end">
            <span className="mb-0.5 text-[10px] leading-none text-bpim-muted">{mode === "bpi" ? "BPI" : "RATE"}</span>
            <span className={mode === "bpi" ? "text-sm leading-none font-bold text-bpim-text lg:text-lg" : "text-sm leading-none font-bold text-bpim-text"}>{mode === "bpi" ? bpi?.toFixed(2) ?? "---" : rate}</span>
            {mode === "bpi" && <ScoreComparison
              previous={previous}
              value={rival?.bpi?.toFixed(2) ?? null}
              change={bpiDiff}
              unit="bpi"
            />}
          </div>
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
      <span className="mt-0.5 text-[10px] font-bold text-bpim-success">
        +{unit === "bpi" ? change.toFixed(2) : change}
      </span>
    );
  }

  return (
    <div className="flex flex-col items-end">
      <span className="text-[9px] leading-none text-bpim-muted">
        {previous.previousLabel}{value ?? previous.missingLabel}
      </span>
      {value !== null && change !== undefined && <ScoreDelta value={change} unit={unit} />}
    </div>
  );
}

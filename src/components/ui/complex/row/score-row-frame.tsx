import type { ReactNode } from "react";
import { CLEAR_LAMP_COLORS } from "@/constants/theme/clearLampColors";
import { DIFFICULTY_BADGE_COLORS } from "@/constants/theme/difficultyColors";
import { cn } from "@/lib/utils";
import { clickableProps } from "@/utils/common/clickableProps";
import { getDJRank } from "@/utils/songs/djRank";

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
  const { title, difficulty, difficultyLevel, clearState, exScore, notes } = song;
  const lamp = CLEAR_LAMP_COLORS[clearState ?? "NO PLAY"] ?? CLEAR_LAMP_COLORS["NO PLAY"];

  return (
    <div
      {...clickableProps(onSelect)}
      className={cn(
        "relative w-full cursor-pointer overflow-hidden rounded-sm bg-bpim-surface transition-colors duration-200 hover:bg-bpim-overlay focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bpim-primary",
        unplayedTendency && "opacity-50",
      )}
    >
      <div className={cn("absolute inset-y-0 left-0 z-10 w-1", lamp)} role="img" aria-label={clearState ?? "NO PLAY"} />
      <div className="grid grid-cols-[1fr_auto]">
        <div className="flex min-w-0 items-center py-2 pr-3 pl-4">
          <div className="flex w-full flex-col gap-0.5">
            <h3 className="truncate text-sm leading-tight font-bold text-bpim-text">{title}</h3>
            <div className="flex items-center gap-1.5 sm:grid sm:grid-cols-[32px_12px_70px_70px] sm:gap-2">
              <span className={cn(
                "flex h-4.5 w-8 shrink-0 items-center justify-center rounded-sm text-[11px] leading-none font-bold text-white",
                DIFFICULTY_BADGE_COLORS[difficulty.toUpperCase()] ?? "bg-bpim-surface-2",
              )}>
                {difficultyLevel}
              </span>
              <span title={difficulty} className="shrink-0 text-xs leading-none font-bold text-bpim-muted sm:text-center">
                {difficulty.charAt(0).toUpperCase()}
              </span>
              {exScore !== null && notes > 0 && (["current", "next"] as const).map((mode) => (
                <span
                  key={mode}
                  className={cn("font-mono text-[10px] leading-none whitespace-nowrap text-bpim-text max-[380px]:text-[9px]", mode === "next" && "max-[340px]:hidden")}
                >
                  {getDJRank(exScore, notes * 2, { mode, output: "label" })}
                  <span className="ml-0.5 text-bpim-muted">{getDJRank(exScore, notes * 2, { mode, output: "value" })}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="flex shrink-0 items-center bg-bpim-bg/30 p-2 lg:p-4">
          <div className="flex items-end gap-3 font-mono">{scores}</div>
        </div>
      </div>
      {details}
    </div>
  );
}

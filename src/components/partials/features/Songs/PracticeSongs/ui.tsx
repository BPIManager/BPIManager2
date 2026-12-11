import Link from "next/link";
import { ELEMENT_LABELS, type ElementId } from "@bpim/chart-detect";
import { ExternalLink } from "lucide-react";
import DifficultyBadge from "@/components/partials/common/Songs/DifficultyBadge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { PRACTICE_ELEMENTS, PRACTICE_LEVELS } from "@/constants/iidx/practice";
import type { PracticeSong } from "@/types/songs/practice";
import { formatSection, topPercent } from "@/utils/songs/chartElements";
import { buildTextageUrl } from "@/utils/songs/links";
import { cn } from "@/lib/utils";

interface PracticeFilterProps {
  element: ElementId;
  levels: readonly number[];
  onElement: (e: ElementId) => void;
  onToggleLevel: (level: number) => void;
}

export function PracticeFilter({ element, levels, onElement, onToggleLevel }: PracticeFilterProps) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-bpim-border bg-bpim-surface p-4">
      <p className="text-xs text-bpim-muted">練習したい要素を選ぶと、その要素が強い曲を強い順に並べます</p>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="要素">
        {PRACTICE_ELEMENTS.map((e) => (
          <button
            key={e}
            type="button"
            aria-pressed={e === element}
            onClick={() => onElement(e)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-bpim-primary",
              e === element ? "border-bpim-primary/40 bg-bpim-primary/20 text-bpim-primary" : "border-bpim-border bg-bpim-overlay text-bpim-muted hover:border-bpim-primary/30",
            )}
          >
            {ELEMENT_LABELS[e]}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-4" role="group" aria-label="レベル">
        {PRACTICE_LEVELS.map((l) => (
          <div key={l} className="flex items-center gap-2">
            <Checkbox id={`practice-level-${l}`} checked={levels.includes(l)} onCheckedChange={() => onToggleLevel(l)} className="h-4 w-4 border-bpim-border data-[state=checked]:bg-bpim-primary" />
            <Label htmlFor={`practice-level-${l}`} className="cursor-pointer text-xs font-bold text-bpim-text">
              ☆{l}
            </Label>
          </div>
        ))}
      </div>
    </div>
  );
}

const MAX_SECTIONS = 3;

/** 練習曲の 1 行。☆11・12 は譜面タブへ、楽曲ページのない ☆10 は textage へ移る */
export function PracticeSongRow({ song, element }: { song: PracticeSong; element: ElementId }) {
  const inner = (
    <>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <p className="flex items-center gap-1.5 text-sm font-bold text-bpim-text">
          <span className="truncate">{song.title}</span>
          {song.bpiSongId === null && <ExternalLink className="h-3.5 w-3.5 shrink-0 text-bpim-muted" aria-label="textage で開く" />}
        </p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <DifficultyBadge difficulty={song.difficulty} level={song.difficultyLevel} />
          <span className="font-mono text-xs text-bpim-muted">{song.notes} NOTES</span>
          <span className="font-mono text-xs text-bpim-muted">{song.bpm} BPM</span>
        </div>
        {song.sections.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
            <span className="text-bpim-muted">強い所</span>
            {song.sections.slice(0, MAX_SECTIONS).map((s) => (
              <span key={s.from} className="text-bpim-text">
                {formatSection(s)}
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        <span className="text-xs text-bpim-muted">☆12の</span>
        <span className="text-sm font-bold text-bpim-text">上位{topPercent(song.strength)}%</span>
        {song.isMain && <span className="rounded bg-bpim-primary/20 px-1.5 py-0.5 text-xs font-bold text-bpim-primary">主な要素</span>}
      </div>
    </>
  );
  const className = "flex items-center gap-3 rounded-lg border border-bpim-border bg-bpim-surface px-4 py-3 transition-colors hover:bg-bpim-overlay/60";
  const first = song.sections[0]?.from;
  return (
    <li>
      {song.bpiSongId !== null ? (
        <Link href={{ pathname: `/songs/${song.bpiSongId}/chart`, query: { element, ...(first ? { measure: first } : {}) } }} className={className}>
          {inner}
        </Link>
      ) : (
        <a href={buildTextageUrl(song.textage, 1) ?? undefined} target="_blank" rel="noopener noreferrer" className={className}>
          {inner}
        </a>
      )}
    </li>
  );
}

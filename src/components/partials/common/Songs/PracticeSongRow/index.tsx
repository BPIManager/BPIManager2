import Link from "next/link";
import type { ElementId } from "@bpim/chart-detect";
import { ExternalLink } from "lucide-react";
import DifficultyBadge from "@/components/partials/common/Songs/DifficultyBadge";
import type { PracticeSong } from "@/types/songs/practice";
import { formatSection, topPercent } from "@/utils/songs/chartElements";
import { buildTextageUrl } from "@/utils/songs/links";

const MAX_SECTIONS = 3;

/** 練習曲の 1 行。☆11・12 は譜面タブへ、楽曲ページのない ☆10 は textage へ移る */
function PracticeSongRow({ song, element, onOpen }: { song: PracticeSong; element: ElementId; /** 押したとき。渡さなければページを移る */ onOpen?: () => void }) {
  const inner = (
    <>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <p className="flex items-center gap-1.5 text-sm font-bold text-bpim-text">
          <span className="truncate">{song.title}</span>
          {!onOpen && song.bpiSongId === null && <ExternalLink className="h-3.5 w-3.5 shrink-0 text-bpim-muted" aria-label="textage で開く" />}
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
  const className = "flex w-full items-center gap-3 rounded-lg border border-bpim-border bg-bpim-surface px-4 py-3 text-left transition-colors hover:bg-bpim-overlay/60 focus-visible:outline-2 focus-visible:outline-bpim-primary";
  const first = song.sections[0]?.from;
  return (
    <li>
      {onOpen ? (
        <button type="button" onClick={onOpen} className={className}>
          {inner}
        </button>
      ) : song.bpiSongId !== null ? (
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

export default PracticeSongRow;

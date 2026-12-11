import Link from "next/link";
import { ELEMENT_LABELS } from "@bpim/chart-detect";
import DifficultyBadge from "@/components/partials/common/Songs/DifficultyBadge";
import ElementRadar from "@/components/partials/common/Songs/ElementRadar";
import type { SimilarSongItem } from "@/types/songs/songInfo";

/** 類似楽曲の 1 行 */
function SimilarSongRow({ song }: { song: SimilarSongItem }) {
  return (
    <Link
      href={`/songs/${song.songId}/notes`}
      className="flex items-center gap-3 rounded-lg border border-bpim-border bg-bpim-surface px-4 py-3 transition-colors hover:bg-bpim-overlay/60"
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <p className="truncate text-sm font-bold text-bpim-text">{song.title}</p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <DifficultyBadge difficulty={song.difficulty} level={song.difficultyLevel} />
          <span className="font-mono text-xs text-bpim-muted">{song.notes} NOTES</span>
          <span className="font-mono text-xs text-bpim-muted">{song.bpm} BPM</span>
        </div>
        {song.common.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-bpim-muted">共通</span>
            {song.common.map((e) => (
              <span key={e} className="rounded bg-bpim-primary/20 px-1.5 py-0.5 font-bold text-bpim-primary">
                {ELEMENT_LABELS[e]}
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="w-25 shrink-0" aria-hidden="true">
        <ElementRadar elements={song.elements} isMini />
      </div>
    </Link>
  );
}

export default SimilarSongRow;

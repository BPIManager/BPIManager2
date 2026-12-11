import Link from "next/link";
import { ELEMENT_LABELS } from "@bpim/chart-detect";
import DifficultyBadge from "@/components/partials/common/Songs/DifficultyBadge";
import type { SimilarSongItem } from "@/types/songs/songInfo";

/** 類似楽曲の 1 行 */
function SimilarSongRow({ song, onOpen }: { song: SimilarSongItem; /** 押したとき。渡さなければ楽曲ページへ移る */ onOpen?: () => void }) {
  const inner = (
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
  );
  const className = "flex w-full items-center gap-3 rounded-lg border border-bpim-border bg-bpim-surface px-4 py-3 text-left transition-colors hover:bg-bpim-overlay/60 focus-visible:outline-2 focus-visible:outline-bpim-primary";
  return onOpen ? (
    <button type="button" onClick={onOpen} className={className}>
      {inner}
    </button>
  ) : (
    <Link href={`/songs/${song.songId}/chart`} className={className}>
      {inner}
    </Link>
  );
}

export default SimilarSongRow;

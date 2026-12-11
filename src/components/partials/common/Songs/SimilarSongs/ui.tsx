import type { RefObject } from "react";
import SimilarSongRow from "@/components/partials/common/Songs/SimilarSongRow";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import type { SimilarSongItem } from "@/types/songs/songInfo";

interface SimilarSongsViewProps {
  songs: SimilarSongItem[];
  isReachingEnd: boolean;
  /** 一覧の終わりに置く、続きを読み足す目印 */
  endRef: RefObject<HTMLDivElement | null>;
  onOpen?: (song: SimilarSongItem) => void;
}

function SimilarSongsView({ songs, isReachingEnd, endRef, onOpen }: SimilarSongsViewProps) {
  const list = (items: SimilarSongItem[]) => (
    <ul className="flex flex-col gap-2">
      {items.map((s) => (
        <li key={s.songId}>
          <SimilarSongRow song={s} onOpen={onOpen && (() => onOpen(s))} />
        </li>
      ))}
    </ul>
  );
  const confident = songs.filter((s) => s.confident);
  const possible = songs.filter((s) => !s.confident);

  return (
    <div className="flex flex-col gap-3">
      {confident.length > 0 && list(confident)}
      {possible.length > 0 && (
        <>
          <div className="flex items-center gap-3 py-2">
            <span className="h-0.5 flex-1 bg-bpim-muted/40" aria-hidden />
            <h4 className="shrink-0 text-xs font-bold text-bpim-muted">ここから下は、似ているかもしれない曲</h4>
            <span className="h-0.5 flex-1 bg-bpim-muted/40" aria-hidden />
          </div>
          {list(possible)}
        </>
      )}
      {!isReachingEnd && (
        <div ref={endRef} className="flex min-h-10 items-center justify-center">
          <LoadingSpinner size="md" className="text-bpim-text" />
        </div>
      )}
    </div>
  );
}

export default SimilarSongsView;

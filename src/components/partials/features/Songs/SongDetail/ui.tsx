import { useMemo } from "react";
import ElementBars from "@/components/partials/common/Songs/ElementBars";
import ElementRadar from "@/components/partials/common/Songs/ElementRadar";
import DifficultyBadge from "@/components/partials/common/Songs/DifficultyBadge";
import { buildTextageUrl, buildChartViewerUrl } from "@/utils/songs/links";
import type { SongElement } from "@/types/songs/songElements";
import type { SongListItem } from "@/types/songs/songInfo";

// ---- helpers ----------------------------------------------------------------

function buildYouTubeUrl(song: SongListItem): string {
  const sanitizedTitle = song.title.replace(/-/g, "");
  const query = encodeURIComponent(`${sanitizedTitle} IIDX`);
  return `https://www.youtube.com/results?search_query=${query}`;
}

// ---- SongMetaCard -----------------------------------------------------------

interface SongMetaCardProps {
  song: SongListItem;
  /** 要素の強さ（読み込み中や、解析していない譜面では空） */
  elements: SongElement[];
}

function SongMetaCard({ song, elements }: SongMetaCardProps) {
  const textage1pUrl = useMemo(() => buildTextageUrl(song.textage, 1), [song]);
  const textage2pUrl = useMemo(() => buildTextageUrl(song.textage, 2), [song]);
  const chartViewerUrl = useMemo(() => buildChartViewerUrl(song.textage, song.difficulty), [song]);
  const youtubeUrl = useMemo(() => buildYouTubeUrl(song), [song]);

  return (
    <div className="rounded-xl border border-bpim-border bg-bpim-surface p-4 flex flex-col gap-4 sm:flex-row sm:items-start">
      <div className="flex-1 flex flex-col gap-3">
        <div>
          <p className="text-lg font-bold text-bpim-text">{song.title}</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <DifficultyBadge
              difficulty={song.difficulty}
              level={song.difficultyLevel}
              size="md"
            />
            {textage1pUrl && textage2pUrl && (
              <div className="inline-flex rounded border border-bpim-border overflow-hidden">
                <a
                  href={textage1pUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest bg-bpim-overlay/40 text-bpim-muted hover:text-bpim-text hover:bg-bpim-overlay transition-colors border-r border-bpim-border"
                >
                  textage 1P
                </a>
                <a
                  href={textage2pUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest bg-bpim-overlay/40 text-bpim-muted hover:text-bpim-text hover:bg-bpim-overlay transition-colors"
                >
                  2P
                </a>
              </div>
            )}
            {chartViewerUrl && (
              <a
                href={chartViewerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest border border-bpim-border bg-bpim-overlay/40 text-bpim-muted hover:text-bpim-text hover:bg-bpim-overlay transition-colors"
              >
                Chart Viewer
              </a>
            )}
            <a
              href={youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest border border-bpim-border bg-bpim-overlay/40 text-bpim-muted hover:text-bpim-text hover:bg-bpim-overlay transition-colors"
            >
              YouTube
            </a>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-lg border border-bpim-border bg-bpim-overlay/40 px-3 py-2">
            <p className="text-[10px] font-bold text-bpim-muted uppercase tracking-widest">
              Notes
            </p>
            <p className="mt-0.5 font-mono font-bold text-bpim-text">
              {song.notes}
            </p>
          </div>
          <div className="rounded-lg border border-bpim-border bg-bpim-overlay/40 px-3 py-2">
            <p className="text-[10px] font-bold text-bpim-muted uppercase tracking-widest">
              BPM
            </p>
            <p className="mt-0.5 font-mono font-bold text-bpim-text">
              {song.bpm}
            </p>
          </div>
          {song.wrScore && (
            <div className="rounded-lg border border-bpim-border bg-bpim-overlay/40 px-3 py-2">
              <p className="text-[10px] font-bold text-bpim-muted uppercase tracking-widest">
                WR Score
              </p>
              <p className="mt-0.5 font-mono font-bold text-bpim-text">
                {song.wrScore}
              </p>
            </div>
          )}
          {song.kaidenAvg && (
            <div className="rounded-lg border border-bpim-border bg-bpim-overlay/40 px-3 py-2">
              <p className="text-[10px] font-bold text-bpim-muted uppercase tracking-widest">
                皆伝平均
              </p>
              <p className="mt-0.5 font-mono font-bold text-bpim-text">
                {song.kaidenAvg}
              </p>
            </div>
          )}
        </div>

        {elements.length > 0 && (
          <section className="flex flex-col gap-2">
            <h3 className="text-xs font-bold text-bpim-text">楽曲内評価</h3>
            <ElementBars elements={elements} songId={song.songId} />
          </section>
        )}
      </div>

      <div className="w-full sm:w-80 shrink-0">
        {song.elements ? (
          <ElementRadar elements={song.elements} />
        ) : (
          <div className="flex h-70 items-center justify-center text-sm text-bpim-muted">解析データなし</div>
        )}
      </div>
    </div>
  );
}

export default SongMetaCard;

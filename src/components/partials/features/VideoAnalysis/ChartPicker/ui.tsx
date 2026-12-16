import { ChevronLeft, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { ChartRef, TextageSong } from "@/types/videoAnalysis/chart";
import type { Difficulty } from "@/types/videoAnalysis/domain";
import { DIFFICULTY_INITIAL, DIFFICULTY_TONE } from "@/constants/videoAnalysis/difficulty";
import { cn } from "@/lib/utils";
import DashCard from "@/components/ui/complex/dash-card";

type Props = {
  query: string;
  onQuery: (q: string) => void;
  /** 検索欄に入力がある（なければ、曲名の読み取りの候補を出している） */
  searching: boolean;
  loading: boolean;
  error: string | null;
  songs: TextageSong[];
  song: TextageSong | null;
  onSong: (song: TextageSong | null) => void;
  charts: { difficulty: Difficulty; level: number }[];
  current: ChartRef | null;
  judged: number | null;
  onChart: (difficulty: Difficulty, level: number) => void;
};

export default function ChartPickerView({ query, onQuery, searching, loading, error, songs, song, onSong, charts, current, judged, onChart }: Props) {
  const { t, tFormat } = useTranslation();
  return (
    <DashCard as="section" className="flex flex-col gap-3 p-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-sm font-bold">{t("videoAnalysis.picker.title")}</h2>
        {judged !== null && <p className="text-xs text-bpim-muted">{tFormat("videoAnalysis.picker.judged", { n: judged })}</p>}
      </div>

      <label className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-bpim-muted" aria-hidden />
        <Input value={query} onChange={(e) => onQuery(e.target.value)} placeholder={t("videoAnalysis.picker.search")} aria-label={t("videoAnalysis.picker.search")} className="pl-8" />
      </label>

      {song ? (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => onSong(null)} aria-label={t("videoAnalysis.picker.back")}>
              <ChevronLeft aria-hidden />
            </Button>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">
                {song.title}
                {song.subtitle && <span className="ml-1 text-xs font-normal text-bpim-muted">{song.subtitle}</span>}
              </p>
              <p className="truncate text-xs text-bpim-muted">{song.artist}</p>
            </div>
          </div>
          {loading && charts.length === 0 && <p className="text-xs text-bpim-muted">{t("videoAnalysis.picker.loading")}</p>}
          <div className="flex flex-wrap gap-2">
            {charts.map(({ difficulty, level }) => {
              const selected = current?.song.tag === song.tag && current.difficulty === difficulty;
              return (
                <button
                  key={difficulty}
                  type="button"
                  disabled={selected}
                  onClick={() => onChart(difficulty, level)}
                  className={cn("rounded-lg border px-3 py-1.5 text-sm font-bold transition-opacity hover:opacity-80 disabled:opacity-50", DIFFICULTY_TONE[difficulty])}
                >
                  SP{DIFFICULTY_INITIAL[difficulty]}
                  {level > 0 && ` ☆${level}`}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-1">
          <p className="text-xs text-bpim-muted">{searching ? t("videoAnalysis.picker.results") : t("videoAnalysis.candidates")}</p>
          {error && <p className="text-xs text-bpim-danger">{t("videoAnalysis.picker.loadFailed")}</p>}
          {searching && loading && <p className="text-xs text-bpim-muted">{t("videoAnalysis.picker.loading")}</p>}
          {searching && !loading && !error && songs.length === 0 && <p className="text-xs text-bpim-muted">{t("videoAnalysis.picker.noResult")}</p>}
          <ul className="flex max-h-72 flex-col overflow-y-auto">
            {songs.map((s) => (
              <li key={s.tag}>
                <button type="button" onClick={() => onSong(s)} className="flex w-full min-w-0 flex-col items-start rounded-lg px-2 py-1.5 text-left hover:bg-bpim-overlay/50">
                  <span className="w-full truncate text-sm font-medium">
                    {s.title}
                    {s.subtitle && <span className="ml-1 text-xs font-normal text-bpim-muted">{s.subtitle}</span>}
                  </span>
                  <span className="w-full truncate text-xs text-bpim-muted">{s.artist}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </DashCard>
  );
}

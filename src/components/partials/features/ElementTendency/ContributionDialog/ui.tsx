import Link from "next/link";
import { ELEMENT_LABELS, type ElementId } from "@bpim/chart-detect";
import { ArrowDown, ArrowUp } from "lucide-react";
import DifficultyBadge from "@/components/partials/common/Songs/DifficultyBadge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { TendencySong } from "@/types/stats/elementTendency";
import type { ContributionSort, ContributionSortKey } from "@/utils/stats/elementTendency";

const COLUMNS: { key: ContributionSortKey; label: string }[] = [
  { key: "title", label: "曲" },
  { key: "bpi", label: "BPI" },
  { key: "value", label: "貢献" },
  { key: "ratio", label: "比重" },
];

/** eBPI の下限。貢献の合計は、ここからの点数になる */
const BPI_FLOOR = -15;

const ROW_GRID = "grid grid-cols-[minmax(0,1fr)_3.5rem_3.5rem_3.5rem] items-center gap-2 px-4";

function ContributionRow({ song }: { song: TendencySong }) {
  const { songId, title, difficulty, difficultyLevel, bpi, contribution } = song;
  const isPlayed = contribution.value !== null;
  return (
    <li>
      <Link href={`/songs/${songId}`} className={cn(ROW_GRID, "py-2.5 transition-colors hover:bg-bpim-overlay/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-bpim-primary")}>
        <span className="flex min-w-0 flex-col items-start gap-1">
          <span className={cn("w-full truncate text-sm font-bold", isPlayed ? "text-bpim-text" : "text-bpim-muted")}>{title}</span>
          <DifficultyBadge difficulty={difficulty} level={difficultyLevel} />
        </span>
        <span className="text-right font-mono text-xs text-bpim-muted">{(isPlayed && bpi?.toFixed(2)) || "-"}</span>
        <span className={cn("text-right font-mono text-sm font-bold", isPlayed ? "text-bpim-primary" : "text-bpim-muted")}>{contribution.value?.toFixed(2) ?? "-"}</span>
        <span className="text-right font-mono text-xs text-bpim-muted">{(contribution.ratio * 100).toFixed(1)}%</span>
      </Link>
    </li>
  );
}

function SortHeader({ sort, onSort }: { sort: ContributionSort; onSort: (key: ContributionSortKey) => void }) {
  const Arrow = sort.isDesc ? ArrowDown : ArrowUp;
  return (
    <div className={cn(ROW_GRID, "border-y border-bpim-border bg-bpim-surface-2 text-xs")}>
      {COLUMNS.map(({ key, label }) => {
        const isActive = sort.key === key;
        return (
          <button
            key={key}
            type="button"
            onClick={() => onSort(key)}
            aria-label={`${label}で並べ替え${isActive ? `（${sort.isDesc ? "降順" : "昇順"}）` : ""}`}
            className={cn(
              "flex items-center gap-0.5 py-3 transition-colors hover:text-bpim-text focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-bpim-primary",
              key !== "title" && "justify-end",
              isActive ? "font-bold text-bpim-text" : "text-bpim-muted",
            )}
          >
            {label}
            {isActive && <Arrow className="h-3 w-3 shrink-0" aria-hidden="true" />}
          </button>
        );
      })}
    </div>
  );
}

function Part({ label, value }: { label: string; value: number }) {
  return (
    <span className="flex flex-col gap-0.5">
      <span className="text-xs text-bpim-muted">{label}</span>
      <span className="font-mono text-sm font-bold text-bpim-text">{value.toFixed(2)}</span>
    </span>
  );
}

interface ContributionDialogViewProps {
  element: ElementId;
  songs: TendencySong[];
  totalBpi: number;
  sort: ContributionSort;
  onSort: (key: ContributionSortKey) => void;
  onClose: () => void;
}

function ContributionDialogView({ element, songs, totalBpi, sort, onSort, onClose }: ContributionDialogViewProps) {
  const played = songs.reduce((sum, s) => sum + (s.contribution.value ?? 0), 0);
  const hasUnplayed = songs.some((s) => s.contribution.value === null);
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent placement="bottom-sheet" disableScrollWrapper className="flex flex-col gap-0 overflow-hidden p-0 md:max-w-lg">
        <DialogHeader className="p-4 pr-12">
          <DialogTitle className="font-bold">{ELEMENT_LABELS[element]}のeBPI</DialogTitle>
          <DialogDescription className="sr-only">各曲がeBPIに貢献した点数</DialogDescription>
        </DialogHeader>
        <div className="flex items-end justify-between gap-2 px-4 pb-4">
          <Part label="eBPI" value={totalBpi} />
          <span className="text-bpim-muted">=</span>
          <Part label="基準" value={BPI_FLOOR} />
          <span className="text-bpim-muted">+</span>
          <Part label="プレー済み" value={played} />
          {hasUnplayed && (
            <>
              <span className="text-bpim-muted">+</span>
              <Part label="未プレー予測" value={Math.max(totalBpi - BPI_FLOOR - played, 0)} />
            </>
          )}
        </div>
        <SortHeader sort={sort} onSort={onSort} />
        <ul className="custom-scrollbar flex min-h-0 flex-1 flex-col divide-y divide-bpim-border overflow-y-auto overscroll-contain">
          {songs.map((song) => (
            <ContributionRow key={song.songId} song={song} />
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}

export default ContributionDialogView;

import Link from "next/link";
import { ELEMENT_LABELS, type ElementId } from "@bpim/chart-detect";
import { ArrowDown, ArrowUp } from "lucide-react";
import DifficultyBadge from "@/components/partials/common/Songs/DifficultyBadge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { TendencySong } from "@/types/stats/elementTendency";
import type {
  ContributionSort,
  ContributionSortKey,
} from "@/utils/stats/elementTendency";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";

const COLUMNS: { key: ContributionSortKey; label: string }[] = [
  { key: "title", label: "曲" },
  { key: "bpi", label: "BPI" },
  { key: "value", label: "貢献" },
  { key: "ratio", label: "比重" },
];

/** eBPI の下限。貢献の合計は、ここからの点数になる */
const BPI_FLOOR = -15;

const ROW_GRID =
  "grid grid-cols-[minmax(0,1fr)_3.5rem_3.5rem_3.5rem] items-center gap-2 px-4";

function ContributionRow({ song }: { song: TendencySong }) {
  const { songId, title, difficulty, difficultyLevel, bpi, contribution } =
    song;
  const isPlayed = contribution.value !== null;
  return (
    <li>
      <Link
        href={`/songs/${songId}`}
        className={cn(
          ROW_GRID,
          "py-2.5 transition-colors hover:bg-bpim-overlay/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-bpim-primary",
        )}
      >
        <Stack asChild gap="xs" minWidth="0" align="start">
          <span>
            <Text
              as="span"
              variant="inherit"
              width="full"
              truncate
              size="sm"
              weight="bold"
              color={isPlayed ? "text" : "muted"}
            >
              {title}
            </Text>
            <DifficultyBadge difficulty={difficulty} level={difficultyLevel} />
          </span>
        </Stack>
        <Text variant="supporting" align="right" family="mono">
          {(isPlayed && bpi?.toFixed(2)) || "-"}
        </Text>
        <Text
          as="span"
          variant="inherit"
          align="right"
          family="mono"
          size="sm"
          weight="bold"
          color={isPlayed ? "primary" : "muted"}
        >
          {contribution.value?.toFixed(2) ?? "-"}
        </Text>
        <Text variant="supporting" align="right" family="mono">
          {(contribution.ratio * 100).toFixed(1)}%
        </Text>
      </Link>
    </li>
  );
}

function SortHeader({
  sort,
  onSort,
}: {
  sort: ContributionSort;
  onSort: (key: ContributionSortKey) => void;
}) {
  const Arrow = sort.isDesc ? ArrowDown : ArrowUp;
  return (
    <div
      className={cn(
        ROW_GRID,
        "border-y border-bpim-border bg-bpim-surface-2 text-xs",
      )}
    >
      {COLUMNS.map(({ key, label }) => {
        const isActive = sort.key === key;
        return (
          <Button
            variant="unstyled"
            key={key}
            type="button"
            onClick={() => onSort(key)}
            aria-label={`${label}で並べ替え${isActive ? `（${sort.isDesc ? "降順" : "昇順"}）` : ""}`}
            className={cn(
              "focus-visible:-outline-offset-2",
              key !== "title" && "",
              isActive ? "" : "",
            )}
            display={"flex"}
            align={"center"}
            gap={"micro"}
            paddingY={"lg"}
            transition={"colors"}
            hoverForeground={"text"}
            focusOutline={"primary"}
            justify={key !== "title" ? "end" : undefined}
            textWeight={isActive ? "bold" : undefined}
            foreground={!isActive ? "muted" : isActive ? "text" : undefined}
          >
            {label}
            {isActive && (
              <Arrow className="h-3 w-3 shrink-0" aria-hidden="true" />
            )}
          </Button>
        );
      })}
    </div>
  );
}

function Part({ label, value }: { label: string; value: number }) {
  return (
    <Stack asChild gap="micro">
      <span>
        <Text variant="supporting">{label}</Text>
        <Text variant="strong" family="mono">
          {value.toFixed(2)}
        </Text>
      </span>
    </Stack>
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

function ContributionDialogView({
  element,
  songs,
  totalBpi,
  sort,
  onSort,
  onClose,
}: ContributionDialogViewProps) {
  const played = songs.reduce((sum, s) => sum + (s.contribution.value ?? 0), 0);
  const hasUnplayed = songs.some((s) => s.contribution.value === null);
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        placement="bottom-sheet"
        disableScrollWrapper
        className="flex flex-col gap-0 overflow-hidden p-0 md:max-w-lg"
      >
        <DialogHeader className="p-4 pr-12">
          <DialogTitle className="font-bold">
            {ELEMENT_LABELS[element]}のeBPI
          </DialogTitle>
          <DialogDescription className="sr-only">
            各曲がeBPIに貢献した点数
          </DialogDescription>
        </DialogHeader>
        <Inline
          paddingBottom="xl"
          gap="md"
          align="end"
          justify="between"
          paddingX="xl"
        >
          <Part label="eBPI" value={totalBpi} />
          <Text variant="inherit" color="muted">
            =
          </Text>
          <Part label="基準" value={BPI_FLOOR} />
          <Text variant="inherit" color="muted">
            +
          </Text>
          <Part label="プレー済み" value={played} />
          {hasUnplayed && (
            <>
              <Text variant="inherit" color="muted">
                +
              </Text>
              <Part
                label="未プレー予測"
                value={Math.max(totalBpi - BPI_FLOOR - played, 0)}
              />
            </>
          )}
        </Inline>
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

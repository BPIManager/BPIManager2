import Link from "next/link";
import { ELEMENT_LABELS, type ElementId } from "@bpim/chart-detect";
import { ArrowDown, ArrowUp } from "lucide-react";
import DifficultyBadge from "@/components/ui/complex/iidx/difficulty-badge/difficulty-badge";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import type { TendencySong } from "@/types/stats/elementTendency";
import type {
  ContributionSort,
  ContributionSortKey,
} from "@/utils/stats/elementTendency";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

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
      <Box
        asChild
        py={2.5}
        transition="colors"
        _hover={{ bg: "bpim-overlay/60" }}
        _focusVisible={{
          outline: 2,
          outlineOffset: -2,
          outlineColor: "bpim-primary",
        }}
      >
        <Link href={`/songs/${songId}`} className={ROW_GRID}>
          <Flex as="span" minW={0} direction="col" align="start" gap={1}>
            <Text
              w="full"
              truncate
              fontSize="sm"
              fontWeight="bold"
              color={isPlayed ? "bpim-text" : "bpim-muted"}
            >
              {title}
            </Text>
            <DifficultyBadge difficulty={difficulty} level={difficultyLevel} />
          </Flex>
          <Text
            textAlign="right"
            fontFamily="mono"
            fontSize="xs"
            color="bpim-muted"
          >
            {(isPlayed && bpi?.toFixed(2)) || "-"}
          </Text>
          <Text
            textAlign="right"
            fontFamily="mono"
            fontSize="sm"
            fontWeight="bold"
            color={isPlayed ? "bpim-primary" : "bpim-muted"}
          >
            {contribution.value?.toFixed(2) ?? "-"}
          </Text>
          <Text
            textAlign="right"
            fontFamily="mono"
            fontSize="xs"
            color="bpim-muted"
          >
            {(contribution.ratio * 100).toFixed(1)}%
          </Text>
        </Link>
      </Box>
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
    <Box
      position="sticky"
      top={0}
      borderB
      borderColor="bpim-border"
      bg="bpim-surface-2"
      fontSize="xs"
      className={ROW_GRID}
    >
      {COLUMNS.map(({ key, label }) => {
        const isActive = sort.key === key;
        return (
          <Flex
            as="button"
            key={key}
            type="button"
            onClick={() => onSort(key)}
            aria-label={`${label}で並べ替え${isActive ? `（${sort.isDesc ? "降順" : "昇順"}）` : ""}`}
            align="center"
            gap={0.5}
            py={3}
            transition="colors"
            justify={key !== "title" ? "end" : undefined}
            fontWeight={isActive ? "bold" : undefined}
            color={isActive ? "bpim-text" : "bpim-muted"}
            _hover={{ color: "bpim-text" }}
            _focusVisible={{
              outline: 2,
              outlineOffset: -2,
              outlineColor: "bpim-primary",
            }}
          >
            {label}
            {isActive && (
              <Box asChild h={3} w={3} shrink={0}>
                <Arrow aria-hidden="true" />
              </Box>
            )}
          </Flex>
        );
      })}
    </Box>
  );
}

function Part({ label, value }: { label: string; value: number }) {
  return (
    <Flex as="span" direction="col" gap={0.5}>
      <Text fontSize="xs" color="bpim-muted">
        {label}
      </Text>
      <Text fontFamily="mono" fontSize="sm" fontWeight="bold" color="bpim-text">
        {value.toFixed(2)}
      </Text>
    </Flex>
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
    <ResponsiveSheet
      open
      onOpenChange={(open) => !open && onClose()}
      title={`${ELEMENT_LABELS[element]}のeBPI`}
      description="各曲がeBPIに貢献した点数"
      size="lg"
      height="tall"
      gap={0}
      padded={false}
      headerExtra={
        <Flex align="end" justify="between" gap={2} pt={2}>
          <Part label="eBPI" value={totalBpi} />
          <Text color="bpim-muted">=</Text>
          <Part label="基準" value={BPI_FLOOR} />
          <Text color="bpim-muted">+</Text>
          <Part label="プレー済み" value={played} />
          {hasUnplayed && (
            <>
              <Text color="bpim-muted">+</Text>
              <Part
                label="未プレー予測"
                value={Math.max(totalBpi - BPI_FLOOR - played, 0)}
              />
            </>
          )}
        </Flex>
      }
    >
      <SortHeader sort={sort} onSort={onSort} />
      <Flex as="ul" direction="col" divideY divideColor="bpim-border">
        {songs.map((song) => (
          <ContributionRow key={song.songId} song={song} />
        ))}
      </Flex>
    </ResponsiveSheet>
  );
}

export default ContributionDialogView;

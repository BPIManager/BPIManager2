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
import Surface from "@/components/ui/complex/layout/surface/surface";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { TranslationKey } from "@/lib/i18n/translations";

const COLUMNS: { key: ContributionSortKey; label: TranslationKey | "BPI" }[] = [
  { key: "title", label: "tendency.contrib.col.title" },
  { key: "bpi", label: "BPI" },
  { key: "value", label: "tendency.contrib.col.value" },
  { key: "ratio", label: "tendency.contrib.col.ratio" },
];

/** eBPI の下限。貢献の合計は、ここからの点数になる */
const BPI_FLOOR = -15;

const ROW_TEMPLATE = "minmax(0,1fr) 3.5rem 3.5rem 3.5rem";

function ContributionRow({ song }: { song: TendencySong }) {
  const { songId, title, difficulty, difficultyLevel, bpi, contribution } =
    song;
  const isPlayed = contribution.value !== null;
  return (
    <li>
      <Surface
        asChild
        variant="ghost"
        shape="square"
        interactive
        display="grid"
        template={ROW_TEMPLATE}
        align="center"
        gap={2}
        padX="lg"
        padY="sm"
      >
        <Link href={`/songs/${songId}`}>
          <Flex as="span" minW={0} direction="col" align="start" gap={1}>
            <Text
              w="full"
              truncate
              textStyle="heading"
              tone={isPlayed ? "default" : "muted"}
            >
              {title}
            </Text>
            <DifficultyBadge difficulty={difficulty} level={difficultyLevel} />
          </Flex>
          <Text textAlign="right" textStyle="body" numeric tone="muted">
            {(isPlayed && bpi?.toFixed(2)) || "-"}
          </Text>
          <Text
            textAlign="right"
            textStyle="heading"
            numeric
            tone={isPlayed ? "primary" : "muted"}
          >
            {contribution.value?.toFixed(2) ?? "-"}
          </Text>
          <Text textAlign="right" textStyle="body" numeric tone="muted">
            {(contribution.ratio * 100).toFixed(1)}%
          </Text>
        </Link>
      </Surface>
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
  const { t, tFormat } = useTranslation();
  const Arrow = sort.isDesc ? ArrowDown : ArrowUp;
  return (
    <Surface
      variant="listHeader"
      position="sticky"
      top={0}
      textStyle="body"
      display="grid"
      template={ROW_TEMPLATE}
      align="center"
      gap={2}
      padX="lg"
    >
      {COLUMNS.map(({ key, label: labelKey }) => {
        const isActive = sort.key === key;
        const label = labelKey === "BPI" ? labelKey : t(labelKey);
        return (
          <Surface
            display="flex"
            variant="ghost"
            padding="md"
            interactive
            hoverTone="default"
            as="button"
            key={key}
            type="button"
            onClick={() => onSort(key)}
            aria-label={`${tFormat("tendency.contrib.sortBy", { label })}${isActive ? ` (${t(sort.isDesc ? "tendency.contrib.sortDesc" : "tendency.contrib.sortAsc")})` : ""}`}
            align="center"
            gap={0.5}
            justify={key !== "title" ? "end" : undefined}
            textStyle={isActive ? "strong" : undefined}
            tone={isActive ? "default" : "muted"}
          >
            {label}
            {isActive && (
              <Box asChild h={3} w={3} shrink={0}>
                <Arrow aria-hidden="true" />
              </Box>
            )}
          </Surface>
        );
      })}
    </Surface>
  );
}

function Part({ label, value }: { label: string; value: number }) {
  return (
    <Flex as="span" direction="col" gap={0.5}>
      <Text textStyle="body" tone="muted">
        {label}
      </Text>
      <Text textStyle="heading" numeric tone="default">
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
  const { t, tFormat } = useTranslation();
  const played = songs.reduce((sum, s) => sum + (s.contribution.value ?? 0), 0);
  const hasUnplayed = songs.some((s) => s.contribution.value === null);
  return (
    <ResponsiveSheet
      open
      onOpenChange={(open) => !open && onClose()}
      title={tFormat("tendency.contrib.title", { element: ELEMENT_LABELS[element] })}
      description={t("tendency.contrib.desc")}
      size="lg"
      height="tall"
      gap={0}
      padded={false}
      headerExtra={
        <Flex align="end" justify="between" gap={2} padT="sm">
          <Part label="eBPI" value={totalBpi} />
          <Text tone="muted">=</Text>
          <Part label={t("tendency.contrib.floor")} value={BPI_FLOOR} />
          <Text tone="muted">+</Text>
          <Part label={t("tendency.contrib.played")} value={played} />
          {hasUnplayed && (
            <>
              <Text tone="muted">+</Text>
              <Part
                label={t("tendency.contrib.unplayed")}
                value={Math.max(totalBpi - BPI_FLOOR - played, 0)}
              />
            </>
          )}
        </Flex>
      }
    >
      <SortHeader sort={sort} onSort={onSort} />
      <Flex as="ul" direction="col" rule="betweenY">
        {songs.map((song) => (
          <ContributionRow key={song.songId} song={song} />
        ))}
      </Flex>
    </ResponsiveSheet>
  );
}

export default ContributionDialogView;

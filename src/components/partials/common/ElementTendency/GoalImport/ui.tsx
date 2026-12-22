import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { OptimizeMemoResponse } from "@/hooks/analytics/useOptimizeMemo";
import type { SongTendency } from "@/types/songs/tendency";
import type { GoalCandidate } from "@/utils/goals/tendencyGoal";
import { formatGap } from "@/utils/stats/elementTendency";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Text from "@/components/ui/complex/layout/box/text";
import Surface from "@/components/ui/complex/layout/surface/surface";
import { useTranslation } from "@/hooks/common/useTranslation";

/** 追加先の選択肢で「新しい目標」を表す値 */
export const NEW_GOAL = "new";

const QUICK_COUNT = 10;

interface SongRowProps {
  song: GoalCandidate;
  tendency: SongTendency | undefined;
  isSelected: boolean;
  onToggle: () => void;
}

function SongRow({ song, tendency, isSelected, onToggle }: SongRowProps) {
  const { title, difficulty, exScore, toExScore, gain } = song;
  const { t } = useTranslation();
  return (
    <li>
      <Surface
        display="flex"
        variant="ghost"
        padding="sm"
        interactive
        as="label"
        cursor="pointer"
        align="center"
        gap={3}
      >
        <Box asChild shrink={0}>
          <Checkbox checked={isSelected} onCheckedChange={onToggle} />
        </Box>
        <Flex as="span" minW={0} flex={1} direction="col" gap={1.5}>
          <Text truncate textStyle="heading" tone="default">
            {title}{" "}
            <Text textStyle="body" tone="muted">
              {difficulty.charAt(0)}
            </Text>
          </Text>
          <Flex as="span" align="center" gap={2} textStyle="body">
            <Swatch as="span" paint="track" h={1.5} w={20} overflow="hidden">
              <Swatch
                as="span"
                paint="primary"
                display="block"
                h="full"
                style={{ width: `${(tendency?.ratio ?? 0) * 100}%` }}
              />
            </Swatch>
            <Text numeric tone="muted">
              {Math.round((tendency?.ratio ?? 0) * 100)}%
            </Text>
          </Flex>
        </Flex>
        <Flex
          as="span"
          shrink={0}
          direction="col"
          align="end"
          gap={0.5}
          textStyle="body"
        >
          <Text numeric tone="muted">
            {exScore ?? t("tendency.import.unplayed")} →{" "}
            <Text textStyle="heading" tone="default">
              {toExScore}
            </Text>
          </Text>
          {gain !== null && (
            <Text textStyle="strong" numeric tone="primary">
              {formatGap(gain)}
            </Text>
          )}
        </Flex>
      </Surface>
    </li>
  );
}

interface GoalImportViewProps {
  label: string;
  candidates: GoalCandidate[];
  tendencies: Map<number, SongTendency>;
  selected: Set<number>;
  onToggle: (songId: number) => void;
  onSelect: (songs: GoalCandidate[]) => void;
  memos: OptimizeMemoResponse[];
  goalId: string;
  onGoalChange: (id: string) => void;
  isSaving: boolean;
  onSave: () => void;
  onClose: () => void;
}

function GoalImportView({
  label,
  candidates,
  tendencies,
  selected,
  onToggle,
  onSelect,
  memos,
  goalId,
  onGoalChange,
  isSaving,
  onSave,
  onClose,
}: GoalImportViewProps) {
  const { t, tFormat } = useTranslation();
  const goalLabel = (m: OptimizeMemoResponse) =>
    tFormat(
      m.kind === "custom"
        ? "tendency.import.goalLabelCustom"
        : "tendency.import.goalLabelAuto",
      {
        date: new Date(m.createdAt).toLocaleDateString(),
        n: m.reportData.steps.length,
      },
    );
  const quickPicks = [
    {
      name: tFormat("tendency.import.quick.growth", { n: QUICK_COUNT }),
      songs: candidates.slice(0, QUICK_COUNT),
    },
    {
      name: tFormat("tendency.import.quick.strong", {
        label,
        n: QUICK_COUNT,
      }),
      songs: [...candidates]
        .sort((a, b) => b.weight - a.weight)
        .slice(0, QUICK_COUNT),
    },
    { name: t("tendency.import.quick.all"), songs: candidates },
    { name: t("tendency.import.quick.none"), songs: [] },
  ];
  return (
    <ResponsiveSheet
      open
      onOpenChange={(open) => !open && !isSaving && onClose()}
      dismissible={!isSaving}
      title={tFormat("tendency.import.title", { label })}
      description={t("tendency.import.desc")}
      size="lg"
      height="tall"
      gap={0}
      padded={false}
      headerExtra={
        <Flex wrap="wrap" gap={1.5} padT="sm">
          {quickPicks.map(({ name, songs }) => (
            <Box asChild key={name} textStyle="body">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onSelect(songs)}
              >
                {name}
              </Button>
            </Box>
          ))}
        </Flex>
      }
      footer={
        <Flex w="full" direction="col" gap={3}>
          <Select value={goalId} onValueChange={onGoalChange}>
            <Box asChild h={9} w="full" tone="default">
              <SelectTrigger aria-label={t("tendency.import.target")}>
                <SelectValue />
              </SelectTrigger>
            </Box>
            <Box asChild z={1010} tone="default">
              <SelectContent>
                <SelectItem value={NEW_GOAL}>
                  {t("tendency.import.newGoal")}
                </SelectItem>
                {memos.map((m) => (
                  <SelectItem key={m.reportId} value={m.reportId}>
                    {goalLabel(m)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Box>
          </Select>
          <Box asChild w="full" textStyle="strong">
            <Button disabled={selected.size === 0 || isSaving} onClick={onSave}>
              {isSaving ? (
                <LoadingSpinner size="sm" />
              ) : (
                tFormat("tendency.import.addN", { n: selected.size })
              )}
            </Button>
          </Box>
        </Flex>
      }
    >
      <Flex as="ul" direction="col" rule="betweenY">
        {candidates.map((song) => (
          <SongRow
            key={song.songId}
            song={song}
            tendency={tendencies.get(song.songId)}
            isSelected={selected.has(song.songId)}
            onToggle={() => onToggle(song.songId)}
          />
        ))}
      </Flex>
    </ResponsiveSheet>
  );
}

export default GoalImportView;

import type { ComponentProps } from "react";
import { ArrowLeft } from "lucide-react";
import { ELEMENT_LABELS, type ElementId } from "@bpim/chart-detect";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import EmptyState from "@/components/ui/complex/feedback/empty-state/empty-state";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import SegmentedControl from "@/components/ui/complex/navigation/segmented-control/segmented-control";
import Surface from "@/components/ui/complex/layout/surface/surface";
import TextLink from "@/components/ui/complex/navigation/text-link/text-link";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import type { ElementTendency } from "@/types/stats/elementTendency";
import { GOAL_LEVELS, type GoalLevel } from "@/utils/goals/tendencyGoal";
import { formatBpiGap } from "@/utils/stats/elementTendency";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { TranslationKey } from "@/lib/i18n/translations";

export type TendencyGoalMode = "strong" | "weak";

export const LEVEL_TEXT: Record<
  GoalLevel,
  { label: TranslationKey; description: TranslationKey }
> = {
  average: {
    label: "tendency.goal.level.average",
    description: "tendency.goal.level.average.desc",
  },
  high: {
    label: "tendency.goal.level.high",
    description: "tendency.goal.level.high.desc",
  },
  top: {
    label: "tendency.goal.level.top",
    description: "tendency.goal.level.top.desc",
  },
};

/** 目標に入れる曲数の選択肢。all は目標に届いていない全曲 */
/** 目標に入れる曲のレベル。傾向の得意・苦手は ☆12 で決まる */
export type SongLevels = "11" | "12" | "both";

export const SONG_LEVELS: Record<SongLevels, number[]> = {
  "11": [11],
  "12": [12],
  both: [11, 12],
};

export type SongCount = "all" | "10" | "20" | "50";

export const SONG_COUNTS: SongCount[] = ["all", "10", "20", "50"];

const VERDICT_TEXT = {
  strong: "tendency.goal.verdict.strong",
  weak: "tendency.goal.verdict.weak",
} as const;

const MODE_TEXT: Record<TendencyGoalMode, TranslationKey> = {
  strong: "tendency.goal.mode.strong",
  weak: "tendency.goal.mode.weak",
};

interface ElementRowProps {
  tendency: ElementTendency;
  isSelected: boolean;
  onToggle: () => void;
}

function ElementRow({ tendency, isSelected, onToggle }: ElementRowProps) {
  const { element, verdict, bpiGap } = tendency;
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
        <Text flex={1} textStyle="heading" tone="default">
          {ELEMENT_LABELS[element]}
        </Text>
        <Text
          w={8}
          textStyle="body"
          tone={verdict === "strong" ? "primary" : "muted"}
        >
          {verdict && verdict !== "even" ? t(VERDICT_TEXT[verdict]) : ""}
        </Text>
        <Text numeric textAlign="right" textStyle="body" tone="muted">
          {bpiGap === null ? "" : formatBpiGap(bpiGap)}
        </Text>
      </Surface>
    </li>
  );
}

interface TendencyGoalSetupProps {
  mode: TendencyGoalMode;
  /** 読み込み中は null */
  elements: ElementTendency[] | null;
  error: ComponentProps<typeof FetchErrorState>["error"];
  selected: ElementId[];
  onToggle: (element: ElementId) => void;
  songLevels: SongLevels;
  onSongLevelsChange: (levels: SongLevels) => void;
  level: GoalLevel;
  onLevelChange: (level: GoalLevel) => void;
  count: SongCount;
  onCountChange: (count: SongCount) => void;
  isLoadingSongs: boolean;
  hasNoCandidates: boolean;
  onNext: () => void;
  onBack: () => void;
}

function TendencyGoalSetup({
  mode,
  elements,
  error,
  selected,
  onToggle,
  songLevels,
  onSongLevelsChange,
  level,
  onLevelChange,
  count,
  onCountChange,
  isLoadingSongs,
  hasNoCandidates,
  onNext,
  onBack,
}: TendencyGoalSetupProps) {
  const { t, tFormat } = useTranslation();
  const songLevelOptions = [
    { value: "11", label: "☆11" },
    { value: "12", label: "☆12" },
    { value: "both", label: t("tendency.goal.songLevel.both") },
  ] as const;
  const countLabel = (value: SongCount) =>
    value === "all"
      ? t("tendency.goal.count.all")
      : tFormat("tendency.goal.count.n", { n: value });
  return (
    <Flex direction="col" gap={4}>
      <TextLink
        variant="quiet"
        as="button"
        onClick={onBack}
        align="center"
        gap={1}
        self="start"
        textStyle="body"
        tone="muted"
      >
        <Box as={ArrowLeft} h={3.5} w={3.5} />
        {t("tendency.goal.back")}
      </TextLink>

      <Text textStyle="heading" tone="default">
        {tFormat("tendency.goal.pick", { mode: t(MODE_TEXT[mode]) })}
      </Text>
      {error ? (
        <FetchErrorState error={error} />
      ) : !elements ? (
        <LoadingSpinner size="sm" />
      ) : (
        <Flex direction="col">
          <Surface
            display="flex"
            variant="listHeader"
            padding="sm"
            align="center"
            gap={3}
            textStyle="body"
            tone="muted"
          >
            <Box w={4} shrink={0} />
            <Text flex={1}>{t("tendency.goal.col.tendency")}</Text>
            <Text w={8}>{t("tendency.goal.col.verdict")}</Text>
            <Text textAlign="right">{t("tendency.goal.col.gap")}</Text>
          </Surface>
          <Flex as="ul" direction="col" rule="betweenY">
            {elements.map((tendency) => (
              <ElementRow
                key={tendency.element}
                tendency={tendency}
                isSelected={selected.includes(tendency.element)}
                onToggle={() => onToggle(tendency.element)}
              />
            ))}
          </Flex>
        </Flex>
      )}

      <Text textStyle="heading" tone="default">
        {t("tendency.goal.targetScore")}
      </Text>
      <SegmentedControl
        label={t("tendency.goal.targetScore")}
        fullWidth
        value={level}
        onChange={onLevelChange}
        options={GOAL_LEVELS.map((value) => ({
          value,
          label: t(LEVEL_TEXT[value].label),
          description: t(LEVEL_TEXT[value].description),
        }))}
      />

      <Text textStyle="heading" tone="default">
        {t("tendency.goal.songLevels")}
      </Text>
      <SegmentedControl
        label={t("tendency.goal.songLevels")}
        fullWidth
        value={songLevels}
        onChange={onSongLevelsChange}
        options={songLevelOptions}
      />

      <Text textStyle="heading" tone="default">
        {t("tendency.goal.songCount")}
      </Text>
      <SegmentedControl
        label={t("tendency.goal.songCountLabel")}
        fullWidth
        value={count}
        onChange={onCountChange}
        options={SONG_COUNTS.map((value) => ({
          value,
          label: countLabel(value),
        }))}
      />

      {hasNoCandidates && (
        <EmptyState
          size="compact"
          title={t("tendency.goal.noCandidates.title")}
          description={t("tendency.goal.noCandidates.desc")}
        />
      )}
      <Box asChild w="full" textStyle="strong">
        <Button
          disabled={selected.length === 0 || isLoadingSongs}
          onClick={onNext}
        >
          {isLoadingSongs ? <LoadingSpinner size="sm" /> : t("tendency.goal.chooseSongs")}
        </Button>
      </Box>
    </Flex>
  );
}

export default TendencyGoalSetup;

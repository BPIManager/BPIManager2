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

export type TendencyGoalMode = "strong" | "weak";

export const LEVEL_TEXT: Record<
  GoalLevel,
  { label: string; description: string }
> = {
  average: {
    label: "平均",
    description: "同じくらいの実力の人の平均",
  },
  high: {
    label: "上のほう",
    description: "今の実力で目指せる上限",
  },
  top: {
    label: "さらに上",
    description: "上振れで目指せそうなスコア",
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

const SONG_LEVEL_OPTIONS = [
  { value: "11", label: "☆11" },
  { value: "12", label: "☆12" },
  { value: "both", label: "両方" },
] as const;

export type SongCount = "all" | "10" | "20" | "50";

export const SONG_COUNTS: SongCount[] = ["all", "10", "20", "50"];

const COUNT_LABEL: Record<SongCount, string> = {
  all: "全曲",
  "10": "10曲",
  "20": "20曲",
  "50": "50曲",
};

const VERDICT_TEXT = { strong: "得意", weak: "苦手" } as const;

const MODE_TEXT: Record<TendencyGoalMode, string> = {
  strong: "得意な傾向",
  weak: "苦手な傾向",
};

interface ElementRowProps {
  tendency: ElementTendency;
  isSelected: boolean;
  onToggle: () => void;
}

function ElementRow({ tendency, isSelected, onToggle }: ElementRowProps) {
  const { element, verdict, bpiGap } = tendency;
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
          {verdict && verdict !== "even" ? VERDICT_TEXT[verdict] : ""}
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
        作成方法の選択に戻る
      </TextLink>

      <Text textStyle="heading" tone="default">
        {MODE_TEXT[mode]}を選ぶ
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
            <Text flex={1}>傾向</Text>
            <Text w={8}>判定</Text>
            <Text textAlign="right">☆12全体の平均BPIとの差</Text>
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
        目標にするスコア
      </Text>
      <SegmentedControl
        label="目標にするスコア"
        fullWidth
        value={level}
        onChange={onLevelChange}
        options={GOAL_LEVELS.map((value) => ({
          value,
          label: LEVEL_TEXT[value].label,
          description: LEVEL_TEXT[value].description,
        }))}
      />

      <Text textStyle="heading" tone="default">
        目標に入れる曲のレベル
      </Text>
      <SegmentedControl
        label="目標に入れる曲のレベル"
        fullWidth
        value={songLevels}
        onChange={onSongLevelsChange}
        options={SONG_LEVEL_OPTIONS}
      />

      <Text textStyle="heading" tone="default">
        目標に入れる曲数（伸びしろが大きい順）
      </Text>
      <SegmentedControl
        label="目標に入れる曲数"
        fullWidth
        value={count}
        onChange={onCountChange}
        options={SONG_COUNTS.map((value) => ({
          value,
          label: COUNT_LABEL[value],
        }))}
      />

      {hasNoCandidates && (
        <EmptyState
          size="compact"
          title="目標にできる曲がありません"
          description="予想スコアを出せるだけのスコアがないか、すべて目標に届いています"
        />
      )}
      <Box asChild w="full" textStyle="strong">
        <Button
          disabled={selected.length === 0 || isLoadingSongs}
          onClick={onNext}
        >
          {isLoadingSongs ? <LoadingSpinner size="sm" /> : "曲を選ぶ"}
        </Button>
      </Box>
    </Flex>
  );
}

export default TendencyGoalSetup;

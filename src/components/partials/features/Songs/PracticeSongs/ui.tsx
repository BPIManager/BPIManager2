import { ELEMENT_LABELS, type ElementId } from "@bpim/chart-detect";
import LevelCheckboxes from "@/components/ui/complex/form/level-checkboxes/level-checkboxes";
import HelpTooltip from "@/components/ui/complex/feedback/help-tooltip/help-tooltip";
import { FilterSelect } from "@/components/partials/common/ListControls/FilterControls";
import { PRACTICE_LEVELS } from "@/constants/iidx/practice";
import { SONG_ELEMENTS } from "@/constants/iidx/songElements";
import Flex from "@/components/ui/complex/layout/box/flex";

interface PracticeFilterProps {
  element: ElementId;
  levels: readonly number[];
  onElement: (e: ElementId) => void;
  onToggleLevel: (level: number) => void;
}

export function PracticeFilter({
  element,
  levels,
  onElement,
  onToggleLevel,
}: PracticeFilterProps) {
  return (
    <Flex direction="col" gap={3}>
      <FilterSelect
        label="要素"
        value={element}
        onValueChange={(v) => onElement(v as ElementId)}
        options={SONG_ELEMENTS.map((e) => ({
          value: e,
          label: `要素: ${ELEMENT_LABELS[e]}`,
        }))}
      />
      <Flex align="center" justify="between" gap={2}>
        <LevelCheckboxes
          levels={PRACTICE_LEVELS}
          selected={levels}
          onToggle={onToggleLevel}
        />
        <HelpTooltip align="right">
          選んだ要素が中心で、ほかの要素はあまり難しくない曲を、練習に向いている順に並べています
        </HelpTooltip>
      </Flex>
    </Flex>
  );
}

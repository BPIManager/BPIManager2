import ToggleChip from "@/components/ui/complex/form/toggle-chip/toggle-chip";
import { ELEMENT_LABELS, type ElementId } from "@bpim/chart-detect";
import LevelCheckboxes from "@/components/ui/complex/form/level-checkboxes/level-checkboxes";
import { PRACTICE_LEVELS } from "@/constants/iidx/practice";
import { SONG_ELEMENTS } from "@/constants/iidx/songElements";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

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
    <Flex asChild direction="col" gap={3}>
      <DashCard padding="md">
        <Text as="p" textStyle="body" tone="muted">
          選んだ要素が中心で、ほかの要素はあまり難しくない曲を、練習に向いている順に並べています
        </Text>
        <Flex wrap="wrap" gap={1.5} role="group" aria-label="要素">
          {SONG_ELEMENTS.map((e) => (
            <ToggleChip
              key={e}
              appearance="choice"
              pressed={e === element}
              onClick={() => onElement(e)}
            >
              {ELEMENT_LABELS[e]}
            </ToggleChip>
          ))}
        </Flex>
        <LevelCheckboxes
          levels={PRACTICE_LEVELS}
          selected={levels}
          onToggle={onToggleLevel}
        />
      </DashCard>
    </Flex>
  );
}

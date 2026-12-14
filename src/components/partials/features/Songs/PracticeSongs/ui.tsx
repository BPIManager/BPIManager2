import { ELEMENT_LABELS, type ElementId } from "@bpim/chart-detect";
import LevelCheckboxes from "@/components/partials/common/Songs/LevelCheckboxes";
import { PRACTICE_LEVELS } from "@/constants/iidx/practice";
import { SONG_ELEMENTS } from "@/constants/iidx/songElements";
import { cn } from "@/lib/utils";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";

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
    <Stack gap="lg" radius="card" border="default" surface="base" padding="xl">
      <Text as="p" variant="supporting">
        選んだ要素が中心で、ほかの要素はあまり難しくない曲を、練習に向いている順に並べています
      </Text>
      <Inline role="group" aria-label="要素" gap="sm" wrap align="stretch">
        {SONG_ELEMENTS.map((e) => (
          <Button
            variant="unstyled"
            key={e}
            type="button"
            aria-pressed={e === element}
            onClick={() => onElement(e)}
            className={cn(
              "",
              e === element
                ? "border-bpim-primary/40"
                : "hover:border-bpim-primary/30",
            )}
            radius={"full"}
            borderSide={"all"}
            paddingX={"lg"}
            paddingY={"sm"}
            textSize={"xs"}
            textWeight={"bold"}
            transition={"colors"}
            focusOutline={"primary"}
            background={e === element ? "primary-muted" : undefined}
            foreground={
              !(e === element) ? "muted" : e === element ? "primary" : undefined
            }
            borderColor={!(e === element) ? "default" : undefined}
            surface={!(e === element) ? "overlay" : undefined}
          >
            {ELEMENT_LABELS[e]}
          </Button>
        ))}
      </Inline>
      <LevelCheckboxes
        levels={PRACTICE_LEVELS}
        selected={levels}
        onToggle={onToggleLevel}
      />
    </Stack>
  );
}

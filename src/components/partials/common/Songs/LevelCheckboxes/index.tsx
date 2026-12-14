import { useId } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import Text from "@/components/ui/complex/typography/text";
import { Inline } from "@/components/ui/complex/layout/layout";

interface LevelCheckboxesProps {
  levels: readonly number[];
  selected: readonly number[];
  onToggle: (level: number) => void;
}

/** 難易度レベルの絞り込み */
function LevelCheckboxes({ levels, selected, onToggle }: LevelCheckboxesProps) {
  const id = useId();
  return (
    <Inline
      width="fit"
      role="group"
      aria-label="レベル"
      gap="xl"
      wrap
      align="center"
      radius="lg"
      border="default"
      paddingX="lg"
      paddingY="comfortable"
    >
      {levels.map((l) => (
        <Inline key={l} gap="md" align="center">
          <Checkbox
            id={`${id}-${l}`}
            checked={selected.includes(l)}
            onCheckedChange={() => onToggle(l)}
            className="h-4 w-4 border-bpim-border data-[state=checked]:bg-bpim-primary"
          />
          <Text
            as="label"
            htmlFor={`${id}-${l}`}
            cursor="pointer"
            size="xs"
            weight="bold"
            color="text"
          >
            ☆{l}
          </Text>
        </Inline>
      ))}
    </Inline>
  );
}

export default LevelCheckboxes;

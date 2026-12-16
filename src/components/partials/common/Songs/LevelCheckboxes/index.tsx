import { useId } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import Box from "@/components/ui/complex/layout/box/box";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Flex from "@/components/ui/complex/layout/box/flex";

interface LevelCheckboxesProps {
  levels: readonly number[];
  selected: readonly number[];
  onToggle: (level: number) => void;
}

/** 難易度レベルの絞り込み */
function LevelCheckboxes({ levels, selected, onToggle }: LevelCheckboxesProps) {
  const id = useId();
  return (
    <Surface
      display="flex"
      variant="outline"
      padding="sm"
      w="fit"
      wrap="wrap"
      align="center"
      gap={4}
      role="group"
      aria-label="レベル"
    >
      {levels.map((l) => (
        <Flex key={l} align="center" gap={2}>
          <Box asChild h={4} w={4}>
            <Checkbox
              id={`${id}-${l}`}
              checked={selected.includes(l)}
              onCheckedChange={() => onToggle(l)}
            />
          </Box>
          <Box asChild cursor="pointer" textStyle="bodyStrong" tone="default">
            <Label htmlFor={`${id}-${l}`}>☆{l}</Label>
          </Box>
        </Flex>
      ))}
    </Surface>
  );
}

export default LevelCheckboxes;

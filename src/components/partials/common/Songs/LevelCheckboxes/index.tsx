import { useId } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import Box from "@/components/ui/complex/layout/box/box";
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
    <Flex
      w="fit"
      wrap="wrap"
      align="center"
      gap={4}
      rounded="lg"
      border
      borderColor="bpim-border"
      px={3}
      py={2.5}
      role="group"
      aria-label="レベル"
    >
      {levels.map((l) => (
        <Flex key={l} align="center" gap={2}>
          <Box
            asChild
            h={4}
            w={4}
            borderColor="bpim-border"
            _checked={{ bg: "bpim-primary" }}
          >
            <Checkbox
              id={`${id}-${l}`}
              checked={selected.includes(l)}
              onCheckedChange={() => onToggle(l)}
            />
          </Box>
          <Box
            asChild
            cursor="pointer"
            fontSize="xs"
            fontWeight="bold"
            color="bpim-text"
          >
            <Label htmlFor={`${id}-${l}`}>☆{l}</Label>
          </Box>
        </Flex>
      ))}
    </Flex>
  );
}

export default LevelCheckboxes;

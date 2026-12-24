import DifficultyChip from "@/components/ui/complex/iidx/difficulty-chip/difficulty-chip";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { AverageItem } from "@/utils/logs/songAverages";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

/** 難易度別の平均。全体の平均のすぐ下に 1 行で並べる */
const DifficultyAverages = ({
  items,
  format,
}: {
  items: AverageItem[];
  format: (value: number) => string;
}) => {
  const { tFormat } = useTranslation();
  return (
    <Flex wrap="wrap" gapX={3} gapY={2}>
      {items.map((item) => (
        <Flex key={item.difficulty} align="center" gap={1}>
          <DifficultyChip difficulty={item.difficulty}>
            <span aria-label={item.difficulty}>{item.difficulty[0]}</span>
          </DifficultyChip>
          <Text textStyle="title" numeric tone="default">
            {format(item.value)}
          </Text>
          <Text textStyle="caption" numeric tone="muted">
            {tFormat("dashboard.figure.songs", { count: item.count })}
          </Text>
        </Flex>
      ))}
    </Flex>
  );
};

export default DifficultyAverages;

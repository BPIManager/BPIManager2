import RollingNumber from "@/components/ui/complex/data/rolling-number/rolling-number";
import DifficultyChip from "@/components/ui/complex/iidx/difficulty-chip/difficulty-chip";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { AverageItem } from "@/utils/logs/songAverages";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

/** 難易度別・レベル別の平均。全体の平均のすぐ下に 1 行で並べる */
const GroupAverages = ({
  items,
  format,
  unit,
}: {
  items: AverageItem[];
  format: (value: number) => string;
  unit?: string;
}) => {
  const { tFormat } = useTranslation();
  return (
    <Flex wrap="wrap" gapX={3} gapY={2}>
      {items.map((item) => (
        <Flex key={item.group} align="center" gap={1}>
          {item.group.startsWith("☆") ? (
            <Text textStyle="bodyStrong" numeric tone="muted">
              {item.group}
            </Text>
          ) : (
            <DifficultyChip difficulty={item.group}>
              <span aria-label={item.group}>{item.group[0]}</span>
            </DifficultyChip>
          )}
          <Text textStyle="title" numeric tone="default">
            <RollingNumber value={format(item.value)} />
            {unit}
          </Text>
          <Text textStyle="caption" numeric tone="muted">
            {tFormat("dashboard.figure.songs", { count: item.count })}
          </Text>
        </Flex>
      ))}
    </Flex>
  );
};

export default GroupAverages;

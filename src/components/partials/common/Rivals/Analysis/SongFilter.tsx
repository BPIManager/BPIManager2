import { useTranslation } from "@/hooks/common/useTranslation";
import { IIDX_DIFFICULTIES } from "@/constants/iidx/bpiDifficulties";
import {
  FilterCheckboxGroup,
  FilterDivider,
} from "@/components/partials/common/ListControls/FilterControls";
import Flex from "@/components/ui/complex/layout/box/flex";

const LEVELS = [11, 12];
export type DifficultyName = (typeof IIDX_DIFFICULTIES)[number];

const SongFilter = ({
  selectedLevels,
  selectedDifficulties,
  onLevelToggle,
  onDifficultyToggle,
}: {
  selectedLevels: Set<number>;
  selectedDifficulties: Set<DifficultyName>;
  onLevelToggle: (level: number) => void;
  onDifficultyToggle: (diff: DifficultyName) => void;
}) => {
  const { t } = useTranslation();
  return (
    <Flex wrap="wrap" align="center" gapX={4} gapY={2}>
      <FilterCheckboxGroup
        inline
        label={t("filter.label.level")}
        items={LEVELS}
        selected={[...selectedLevels]}
        onToggle={onLevelToggle}
        getLabel={(level) => `☆${level}`}
      />
      <FilterDivider />
      <FilterCheckboxGroup
        inline
        label={t("filter.label.difficulty")}
        items={[...IIDX_DIFFICULTIES]}
        selected={[...selectedDifficulties]}
        onToggle={onDifficultyToggle}
        getLabel={(diff) => diff.charAt(0)}
      />
    </Flex>
  );
};

export default SongFilter;

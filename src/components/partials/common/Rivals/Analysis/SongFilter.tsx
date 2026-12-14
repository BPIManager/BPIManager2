import CheckboxChoices from "@/components/ui/complex/filter/checkbox-choices";
import FilterField from "@/components/ui/complex/filter/filter-field";
import { useTranslation } from "@/hooks/common/useTranslation";
import { IIDX_DIFFICULTIES } from "@/constants/iidx/bpiDifficulties";
import { Inline } from "@/components/ui/complex/layout/layout";

const LEVELS = [11, 12] as const;
const DIFFICULTIES = IIDX_DIFFICULTIES;
export type DifficultyName = (typeof DIFFICULTIES)[number];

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
    <div className="rounded-xl border border-bpim-border bg-bpim-bg/80 p-4">
      <Inline gapX="3xl" gapY="lg" wrap align="center">
        <FilterField label={t("filter.level")}>
          <CheckboxChoices
            options={LEVELS.map((value) => ({ value, label: "☆" + value }))}
            selected={[...selectedLevels]}
            onToggle={onLevelToggle}
          />
        </FilterField>
        <FilterField label={t("filter.difficulty")}>
          <CheckboxChoices
            options={DIFFICULTIES.map((value) => ({ value, label: value }))}
            selected={[...selectedDifficulties]}
            onToggle={onDifficultyToggle}
          />
        </FilterField>
      </Inline>
    </div>
  );
};

export default SongFilter;

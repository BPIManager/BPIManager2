import { CheckboxChoice } from "@/components/ui/complex/filter/checkbox-choices";
import FilterField from "@/components/ui/complex/filter/filter-field";
import Text from "@/components/ui/complex/typography/text";
import type { RadarCategory } from "@/types/stats/radar";
import { ALL_RADAR_CATEGORIES, RADAR_COLORS } from "@/constants/iidx/radars";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Inline } from "@/components/ui/complex/layout/layout";

interface RadarCategoryFilterProps {
  selectedCategories: Set<RadarCategory>;
  onToggle: (cat: RadarCategory) => void;
}

const RadarCategoryFilter = ({
  selectedCategories,
  onToggle,
}: RadarCategoryFilterProps) => {
  const { t } = useTranslation();
  return (
    <div className="rounded-xl border border-bpim-border bg-bpim-bg/80 p-4">
      <FilterField label={t("filter.radarCategory")}>
        <Inline gapX="xl" gapY="md" wrap align="center">
          {ALL_RADAR_CATEGORIES.map((cat) => {
            const checked = selectedCategories.has(cat);
            return (
              <CheckboxChoice
                key={cat}
                label={<Text variant="inherit" style={{ color: checked ? RADAR_COLORS[cat] : undefined }}>{cat}</Text>}
                checked={checked}
                activeColor={RADAR_COLORS[cat]}
                onToggle={() => onToggle(cat)}
              />
            );
          })}
        </Inline>
      </FilterField>
    </div>
  );
};

export default RadarCategoryFilter;

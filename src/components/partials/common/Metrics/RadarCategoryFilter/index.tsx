import { Checkbox } from "@/components/ui/checkbox";
import Text from "@/components/ui/complex/typography/text";
import type { RadarCategory } from "@/types/stats/radar";
import { ALL_RADAR_CATEGORIES, RADAR_COLORS } from "@/constants/iidx/radars";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Inline } from "@/components/ui/complex/layout/layout";

interface RadarCategoryFilterProps {
  selectedCategories: Set<RadarCategory>;
  onToggle: (cat: RadarCategory) => void;
  /** チェックボックスDOM idの接頭辞。同一ページ内に複数配置する場合の衝突回避用。 */
  idPrefix: string;
}

const RadarCategoryFilter = ({
  selectedCategories,
  onToggle,
  idPrefix,
}: RadarCategoryFilterProps) => {
  const { t } = useTranslation();
  return (
    <div className="rounded-xl border border-bpim-border bg-bpim-bg/80 p-4">
      <Inline gapX="2xl" gapY="md" wrap align="center">
        <Text
          variant="inherit"
          size="10px"
          weight="black"
          color="muted"
          tracking="widest"
          transform="uppercase"
          noShrink
        >
          {t("arenaAnalysis.radarCategory")}
        </Text>
        {ALL_RADAR_CATEGORIES.map((cat) => {
          const active = selectedCategories.has(cat);
          return (
            <Inline key={cat} gap="sm" align="center">
              <Checkbox
                id={`${idPrefix}-${cat}`}
                checked={active}
                onCheckedChange={() => onToggle(cat)}
                className="h-4 w-4 border-bpim-border"
                style={
                  active
                    ? {
                        backgroundColor: RADAR_COLORS[cat],
                        borderColor: RADAR_COLORS[cat],
                      }
                    : {}
                }
              />
              <Text
                as="label"
                htmlFor={`${idPrefix}-${cat}`}
                cursor="pointer"
                wrap="nowrap"
                style={{ color: active ? RADAR_COLORS[cat] : undefined }}
                size="xs"
                weight="bold"
                color="text"
              >
                {cat}
              </Text>
            </Inline>
          );
        })}
      </Inline>
    </div>
  );
};

export default RadarCategoryFilter;

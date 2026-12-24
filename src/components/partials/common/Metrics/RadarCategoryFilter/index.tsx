import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import type { RadarCategory } from "@/types/stats/radar";
import { ALL_RADAR_CATEGORIES, RADAR_COLORS } from "@/constants/iidx/radars";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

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
    <Flex
      role="group"
      aria-label={t("arenaAnalysis.radarCategory")}
      wrap="wrap"
      align="center"
      gapX={4}
      gapY={2}
    >
      {ALL_RADAR_CATEGORIES.map((cat) => {
        const active = selectedCategories.has(cat);
        return (
          <Flex key={cat} align="center" gap={1.5}>
            <Box asChild h={4} w={4}>
              <Checkbox
                id={`${idPrefix}-${cat}`}
                checked={active}
                onCheckedChange={() => onToggle(cat)}
                style={
                  active
                    ? {
                        backgroundColor: RADAR_COLORS[cat],
                        borderColor: RADAR_COLORS[cat],
                      }
                    : {}
                }
              />
            </Box>
            <Box
              asChild
              cursor="pointer"
              whitespace="nowrap"
              textStyle="bodyStrong"
              tone="default"
            >
              <Label
                htmlFor={`${idPrefix}-${cat}`}
                style={{ color: active ? RADAR_COLORS[cat] : undefined }}
              >
                {cat}
              </Label>
            </Box>
          </Flex>
        );
      })}
    </Flex>
  );
};

export default RadarCategoryFilter;

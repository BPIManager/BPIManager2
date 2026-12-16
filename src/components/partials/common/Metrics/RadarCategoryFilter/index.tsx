import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import type { RadarCategory } from "@/types/stats/radar";
import { ALL_RADAR_CATEGORIES, RADAR_COLORS } from "@/constants/iidx/radars";
import { useTranslation } from "@/hooks/common/useTranslation";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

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
    <Box asChild p={4}>
      <DashCard>
        <Flex wrap="wrap" align="center" gapX={5} gapY={2}>
          <Text shrink={0} fontSize="2xs" fontWeight="black" color="bpim-muted">
            {t("arenaAnalysis.radarCategory")}
          </Text>
          {ALL_RADAR_CATEGORIES.map((cat) => {
            const active = selectedCategories.has(cat);
            return (
              <Flex key={cat} align="center" gap={1.5}>
                <Box asChild h={4} w={4} borderColor="bpim-border">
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
                  fontSize="xs"
                  fontWeight="bold"
                  color="bpim-text"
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
      </DashCard>
    </Box>
  );
};

export default RadarCategoryFilter;

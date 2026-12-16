"use client";

import { FilterParamsFrontend } from "@/types/songs/score";
import { ALL_RADAR_CATEGORIES, RADAR_COLORS } from "@/constants/iidx/radars";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import SectionTitle from "./SectionTitle";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";

interface Props {
  radarCategories: string[] | undefined;
  onChange: (val: Partial<FilterParamsFrontend>) => void;
}

const RadarSection = ({ radarCategories, onChange }: Props) => {
  const { t } = useTranslation();
  const toggle = (cat: string) => {
    const current = radarCategories || [];
    const next = current.includes(cat)
      ? current.filter((c) => c !== cat)
      : [...current, cat];
    onChange({ radarCategories: next });
  };

  return (
    <Flex as="section" direction="col" gap={3}>
      <SectionTitle>{t("filter.radarCategory")}</SectionTitle>
      <Grid cols={3} gap={2}>
        {ALL_RADAR_CATEGORIES.map((cat) => (
          <Flex key={cat} align="center" gap={2}>
            <Checkbox
              id={`radar-${cat}`}
              checked={radarCategories?.includes(cat)}
              onCheckedChange={() => toggle(cat)}
            />
            <Box asChild fontSize="xs" fontWeight="bold">
              <Label
                htmlFor={`radar-${cat}`}
                style={{
                  color: RADAR_COLORS[cat as keyof typeof RADAR_COLORS],
                }}
              >
                {cat}
              </Label>
            </Box>
          </Flex>
        ))}
      </Grid>
    </Flex>
  );
};

export default RadarSection;

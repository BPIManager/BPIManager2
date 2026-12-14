"use client";

import { FilterParamsFrontend } from "@/types/songs/score";
import { ALL_RADAR_CATEGORIES, RADAR_COLORS } from "@/constants/iidx/radars";
import { CheckboxChoice } from "@/components/ui/complex/filter/checkbox-choices";
import Text from "@/components/ui/complex/typography/text";
import SectionTitle from "./SectionTitle";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Grid, Stack } from "@/components/ui/complex/layout/layout";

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
    <Stack asChild gap="lg">
      <section>
        <SectionTitle>{t("filter.radarCategory")}</SectionTitle>
        <Grid gap="md" columns={3}>
          {ALL_RADAR_CATEGORIES.map((cat) => (
            <CheckboxChoice
              key={cat}
              label={<Text color="text" size="xs" weight="bold" style={{ color: RADAR_COLORS[cat] }}>{cat}</Text>}
              checked={radarCategories?.includes(cat) ?? false}
              onToggle={() => toggle(cat)}
            />
          ))}
        </Grid>
      </section>
    </Stack>
  );
};

export default RadarSection;

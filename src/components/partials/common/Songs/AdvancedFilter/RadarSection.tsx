"use client";

import { FilterParamsFrontend } from "@/types/songs/score";
import { ALL_RADAR_CATEGORIES, RADAR_COLORS } from "@/constants/iidx/radars";
import { Checkbox } from "@/components/ui/checkbox";
import Text from "@/components/ui/complex/typography/text";
import SectionTitle from "./SectionTitle";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Grid, Inline, Stack } from "@/components/ui/complex/layout/layout";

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
            <Inline key={cat} gap="md" align="center">
              <Checkbox
                id={`radar-${cat}`}
                checked={radarCategories?.includes(cat)}
                onCheckedChange={() => toggle(cat)}
              />
              <Text
                as="label"
                htmlFor={`radar-${cat}`}

                style={{
                  color: RADAR_COLORS[cat as keyof typeof RADAR_COLORS],
                }}
                size="xs"
                weight="bold"
              >
                {cat}
              </Text>
            </Inline>
          ))}
        </Grid>
      </section>
    </Stack>
  );
};

export default RadarSection;

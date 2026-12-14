"use client";

import { FilterParamsFrontend } from "@/types/songs/score";
import { CLEAR_STATES } from "@/constants/iidx/clearLamps";
import { CheckboxChoice } from "@/components/ui/complex/filter/checkbox-choices";
import Text from "@/components/ui/complex/typography/text";
import SectionTitle from "./SectionTitle";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Grid, Stack } from "@/components/ui/complex/layout/layout";

interface Props {
  clearStates: string[] | undefined;
  onChange: (val: Partial<FilterParamsFrontend>) => void;
}

const ClearStateSection = ({ clearStates, onChange }: Props) => {
  const { t } = useTranslation();
  const toggle = (val: string) => {
    const current = clearStates || [];
    const next = current.includes(val)
      ? current.filter((i) => i !== val)
      : [...current, val];
    onChange({ clearStates: next });
  };

  return (
    <Stack asChild gap="lg">
      <section>
        <SectionTitle>{t("filter.lampState")}</SectionTitle>
        <Grid gap="lg" columns={2}>
          {CLEAR_STATES.map((state) => (
            <CheckboxChoice
              key={state.value}
              label={<Text color="text" size="xs" weight="bold" style={{ color: state.color }}>{state.label}</Text>}
              checked={clearStates?.includes(state.value) ?? false}
              onToggle={() => toggle(state.value)}
            />
          ))}
        </Grid>
      </section>
    </Stack>
  );
};

export default ClearStateSection;

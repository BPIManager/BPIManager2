"use client";

import { FilterParamsFrontend } from "@/types/songs/score";
import { CLEAR_STATES } from "@/constants/iidx/clearLamps";
import { Checkbox } from "@/components/ui/checkbox";
import Text from "@/components/ui/complex/typography/text";
import SectionTitle from "./SectionTitle";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Grid, Inline, Stack } from "@/components/ui/complex/layout/layout";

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
            <Inline key={state.value} gap="md" align="center">
              <Checkbox
                id={`state-${state.value}`}
                checked={clearStates?.includes(state.value)}
                onCheckedChange={() => toggle(state.value)}
              />
              <Text
                as="label"
                htmlFor={`state-${state.value}`}

                style={{ color: state.color }}
                size="xs"
                weight="bold"
              >
                {state.label}
              </Text>
            </Inline>
          ))}
        </Grid>
      </section>
    </Stack>
  );
};

export default ClearStateSection;

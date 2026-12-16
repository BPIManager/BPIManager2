"use client";

import { FilterParamsFrontend } from "@/types/songs/score";
import { CLEAR_STATES } from "@/constants/iidx/clearLamps";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import SectionTitle from "./SectionTitle";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";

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
    <Flex as="section" direction="col" gap={3}>
      <SectionTitle>{t("filter.lampState")}</SectionTitle>
      <Grid cols={2} gap={3}>
        {CLEAR_STATES.map((state) => (
          <Flex key={state.value} align="center" gap={2}>
            <Checkbox
              id={`state-${state.value}`}
              checked={clearStates?.includes(state.value)}
              onCheckedChange={() => toggle(state.value)}
            />
            <Box asChild fontSize="xs" fontWeight="bold">
              <Label
                htmlFor={`state-${state.value}`}
                style={{ color: state.color }}
              >
                {state.label}
              </Label>
            </Box>
          </Flex>
        ))}
      </Grid>
    </Flex>
  );
};

export default ClearStateSection;

"use client";

import { FilterParamsFrontend } from "@/types/songs/score";
import { Input } from "@/components/ui/input";
import SectionTitle from "./SectionTitle";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

interface Props {
  missCountMin: number | undefined;
  missCountMax: number | undefined;
  onChange: (val: Partial<FilterParamsFrontend>) => void;
}

const MissCountSection = ({ missCountMin, missCountMax, onChange }: Props) => {
  const { t } = useTranslation();
  return (
    <Stack asChild gap="lg">
      <section>
        <SectionTitle>{t("filter.missCount")}</SectionTitle>
        <Inline gap="lg" align="center">
          <Input
            placeholder={t("filter.missMin")}
            type="number"
            min={0}
            className="h-9 border-bpim-border bg-bpim-surface-2/60"
            value={missCountMin ?? ""}
            onChange={(e) =>
              onChange({
                missCountMin: e.target.value
                  ? Number(e.target.value)
                  : undefined,
              })
            }
          />
          <Text variant="inherit" color="subtle">
            ~
          </Text>
          <Input
            placeholder={t("filter.missMax")}
            type="number"
            min={0}
            className="h-9 border-bpim-border bg-bpim-surface-2/60"
            value={missCountMax ?? ""}
            onChange={(e) =>
              onChange({
                missCountMax: e.target.value
                  ? Number(e.target.value)
                  : undefined,
              })
            }
          />
        </Inline>
      </section>
    </Stack>
  );
};

export default MissCountSection;

"use client";

import { FilterParamsFrontend } from "@/types/songs/score";
import { Input } from "@/components/ui/input";
import SectionTitle from "./SectionTitle";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

interface Props {
  missCountMin: number | undefined;
  missCountMax: number | undefined;
  onChange: (val: Partial<FilterParamsFrontend>) => void;
}

const MissCountSection = ({ missCountMin, missCountMax, onChange }: Props) => {
  const { t } = useTranslation();
  return (
    <Flex as="section" direction="col" gap={3}>
      <SectionTitle>{t("filter.missCount")}</SectionTitle>
      <Flex align="center" gap={3}>
        <Box asChild h={9} borderColor="bpim-border" bg="bpim-surface-2/60">
          <Input
            placeholder={t("filter.missMin")}
            type="number"
            min={0}
            value={missCountMin ?? ""}
            onChange={(e) =>
              onChange({
                missCountMin: e.target.value
                  ? Number(e.target.value)
                  : undefined,
              })
            }
          />
        </Box>
        <Text color="bpim-subtle">~</Text>
        <Box asChild h={9} borderColor="bpim-border" bg="bpim-surface-2/60">
          <Input
            placeholder={t("filter.missMax")}
            type="number"
            min={0}
            value={missCountMax ?? ""}
            onChange={(e) =>
              onChange({
                missCountMax: e.target.value
                  ? Number(e.target.value)
                  : undefined,
              })
            }
          />
        </Box>
      </Flex>
    </Flex>
  );
};

export default MissCountSection;

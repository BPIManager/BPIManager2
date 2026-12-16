"use client";

import { FilterParamsFrontend } from "@/types/songs/score";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import SectionTitle from "./SectionTitle";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

interface Props {
  bpmMin: number | undefined;
  bpmMax: number | undefined;
  isSofran: boolean | undefined;
  /** 「ソフラン曲を除く」の指定。渡したときだけチェックボックスを出す（対応する一覧のみ） */
  excludeSofran?: boolean;
  withExcludeSofran?: boolean;
  onChange: (val: Partial<FilterParamsFrontend>) => void;
}

const BpmSection = ({
  bpmMin,
  bpmMax,
  isSofran,
  excludeSofran,
  withExcludeSofran = false,
  onChange,
}: Props) => {
  const { t } = useTranslation();
  return (
    <Flex as="section" direction="col" gap={3}>
      <SectionTitle>{t("filter.bpmRange")}</SectionTitle>
      <Flex align="center" gap={3}>
        <Box asChild h={9} borderColor="bpim-border" bg="bpim-surface-2/60">
          <Input
            placeholder="Min"
            type="number"
            value={bpmMin ?? ""}
            onChange={(e) =>
              onChange({
                bpmMin: e.target.value ? Number(e.target.value) : undefined,
              })
            }
          />
        </Box>
        <Text color="bpim-subtle">~</Text>
        <Box asChild h={9} borderColor="bpim-border" bg="bpim-surface-2/60">
          <Input
            placeholder="Max"
            type="number"
            value={bpmMax ?? ""}
            onChange={(e) =>
              onChange({
                bpmMax: e.target.value ? Number(e.target.value) : undefined,
              })
            }
          />
        </Box>
      </Flex>
      <Flex align="center" gap={2}>
        <Checkbox
          id="isSofran"
          checked={!!isSofran}
          onCheckedChange={(checked) => onChange({ isSofran: !!checked })}
        />
        <Box asChild fontSize="sm" fontWeight="medium">
          <Label htmlFor="isSofran">{t("filter.sofranOnly")}</Label>
        </Box>
      </Flex>
      {withExcludeSofran && (
        <Flex align="center" gap={2}>
          <Checkbox
            id="excludeSofran"
            checked={!!excludeSofran}
            onCheckedChange={(checked) =>
              onChange({ excludeSofran: !!checked })
            }
          />
          <Box asChild fontSize="sm" fontWeight="medium">
            <Label htmlFor="excludeSofran">{t("filter.sofranExclude")}</Label>
          </Box>
        </Flex>
      )}
    </Flex>
  );
};

export default BpmSection;

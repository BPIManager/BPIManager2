"use client";

import { FilterParamsFrontend } from "@/types/songs/score";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import Text from "@/components/ui/complex/typography/text";
import SectionTitle from "./SectionTitle";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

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
    <Stack asChild gap="lg">
      <section>
        <SectionTitle>{t("filter.bpmRange")}</SectionTitle>
        <Inline gap="lg" align="center">
          <Input
            placeholder="Min"
            type="number"
            className="h-9 border-bpim-border bg-bpim-surface-2/60"
            value={bpmMin ?? ""}
            onChange={(e) =>
              onChange({
                bpmMin: e.target.value ? Number(e.target.value) : undefined,
              })
            }
          />
          <Text variant="inherit" color="subtle">
            ~
          </Text>
          <Input
            placeholder="Max"
            type="number"
            className="h-9 border-bpim-border bg-bpim-surface-2/60"
            value={bpmMax ?? ""}
            onChange={(e) =>
              onChange({
                bpmMax: e.target.value ? Number(e.target.value) : undefined,
              })
            }
          />
        </Inline>
        <Inline gap="md" align="center">
          <Checkbox
            id="isSofran"
            checked={!!isSofran}
            onCheckedChange={(checked) => onChange({ isSofran: !!checked })}
          />
          <Text as="label" htmlFor="isSofran" size="sm" weight="medium">
            {t("filter.sofranOnly")}
          </Text>
        </Inline>
        {withExcludeSofran && (
          <Inline gap="md" align="center">
            <Checkbox
              id="excludeSofran"
              checked={!!excludeSofran}
              onCheckedChange={(checked) =>
                onChange({ excludeSofran: !!checked })
              }
            />
            <Text as="label" htmlFor="excludeSofran" size="sm" weight="medium">
              {t("filter.sofranExclude")}
            </Text>
          </Inline>
        )}
      </section>
    </Stack>
  );
};

export default BpmSection;

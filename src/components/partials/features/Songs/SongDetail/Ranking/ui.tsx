import { useTranslation } from "@/hooks/common/useTranslation";
import SelectControl from "@/components/ui/complex/filter/select-control";
import { versionsNonDisabledCollection } from "@/constants/iidx/versionTitles";
import Text from "@/components/ui/complex/typography/text";
import { Inline } from "@/components/ui/complex/layout/layout";

interface RankingVersionSelectorProps {
  version: string;
  onChange: (v: string) => void;
}

export function RankingVersionSelector({
  version,
  onChange,
}: RankingVersionSelectorProps) {
  const { t } = useTranslation();
  return (
    <Inline gap="md" align="center" justify="end">
      <Text variant="muted-strong-small">{t("filter.version")}</Text>
      <SelectControl
        label={t("filter.version")}
        value={version}
        onValueChange={onChange}
        tone="background"
        className="h-7 w-36 text-xs"
        options={versionsNonDisabledCollection}
      />
    </Inline>
  );
}

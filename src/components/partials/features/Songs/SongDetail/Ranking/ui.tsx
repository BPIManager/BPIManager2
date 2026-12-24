import { versionsNonDisabledCollection } from "@/constants/iidx/versionTitles";
import { FilterSelect } from "@/components/partials/common/ListControls/FilterControls";
import { useTranslation } from "@/hooks/common/useTranslation";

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
    <FilterSelect
      label={t("filter.label.version")}
      value={version}
      onValueChange={onChange}
      options={[...versionsNonDisabledCollection]}
    />
  );
}

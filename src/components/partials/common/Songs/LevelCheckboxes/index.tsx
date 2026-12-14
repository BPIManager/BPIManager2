import CheckboxChoices from "@/components/ui/complex/filter/checkbox-choices";
import { useTranslation } from "@/hooks/common/useTranslation";

interface LevelCheckboxesProps {
  levels: readonly number[];
  selected: readonly number[];
  onToggle: (level: number) => void;
}

/** 難易度レベルの絞り込み */
function LevelCheckboxes({ levels, selected, onToggle }: LevelCheckboxesProps) {
  const { t } = useTranslation();
  return (
    <CheckboxChoices
      label={t("filter.level")}
      options={levels.map((value) => ({ value, label: "☆" + value }))}
      selected={selected}
      onToggle={onToggle}
      className="w-fit rounded-lg border border-bpim-border px-3 py-2.5"
    />
  );
}

export default LevelCheckboxes;

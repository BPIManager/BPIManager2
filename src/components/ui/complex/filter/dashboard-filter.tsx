import CheckboxChoices from "./checkbox-choices";
import SelectControl from "./select-control";
import DashboardCard from "../card/dashboard-card";
import FilterField from "./filter-field";
import { Inline } from "@/components/ui/complex/layout/layout";

type Option = { value: string; label: string };
type SelectField = {
  label: string;
  value: string;
  options: readonly Option[];
  onChange: (value: string) => void;
};
type CheckField = {
  label: string;
  values: readonly string[];
  options: readonly Option[];
  onToggle: (value: string) => void;
};

function FilterSelect({ label, value, options, onChange }: SelectField) {
  return (
    <FilterField label={label}>
      <SelectControl
        label={label}
        value={value}
        onValueChange={onChange}
        options={options}
        className="w-full text-xs"
      />
    </FilterField>
  );
}

function FilterChecks({ label, values, options, onToggle }: CheckField) {
  return (
    <FilterField label={label}>
      <CheckboxChoices options={options} selected={values} onToggle={onToggle} className="min-h-8" />
    </FilterField>
  );
}

export default function DashboardFilter({
  version,
  compare,
  level,
  difficulty,
}: {
  version: SelectField;
  compare?: SelectField;
  level: CheckField;
  difficulty: CheckField;
}) {
  return (
    <DashboardCard>
      <Inline gapX="3xl" gapY="xl" wrap align="start">
        <div className="w-full min-w-36 sm:w-auto">
          <FilterSelect {...version} />
        </div>
        {compare && (
          <div className="w-full min-w-36 sm:w-auto">
            <FilterSelect {...compare} />
          </div>
        )}
        <FilterChecks {...level} />
        <FilterChecks {...difficulty} />
      </Inline>
    </DashboardCard>
  );
}

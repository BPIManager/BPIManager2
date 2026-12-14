import { useId } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import Text from "@/components/ui/complex/typography/text";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger aria-label={label} className="h-8 w-full text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FilterField>
  );
}

function FilterChecks({ label, values, options, onToggle }: CheckField) {
  const id = useId();
  return (
    <FilterField label={label}>
      <Inline minHeight="8" gapX="xl" gapY="md" wrap align="center">
        {options.map((option) => (
          <Inline key={option.value} gap="md" align="center">
            <Checkbox
              id={`${id}-${option.value}`}
              checked={values.includes(option.value)}
              onCheckedChange={() => onToggle(option.value)}
            />
            <Text
              as="label"
              htmlFor={`${id}-${option.value}`}
              cursor="pointer"
              size="xs"
            >
              {option.label}
            </Text>
          </Inline>
        ))}
      </Inline>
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

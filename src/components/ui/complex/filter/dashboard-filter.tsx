import { useId } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import DashboardCard from "../card/dashboard-card";
import FilterField from "./filter-field";

type Option = { value: string; label: string };
type SelectField = { label: string; value: string; options: readonly Option[]; onChange: (value: string) => void };
type CheckField = { label: string; values: readonly string[]; options: readonly Option[]; onToggle: (value: string) => void };

function FilterSelect({ label, value, options, onChange }: SelectField) {
  return (
    <FilterField label={label}>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger aria-label={label} className="h-8 w-full text-xs"><SelectValue /></SelectTrigger>
        <SelectContent>
          {options.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}
        </SelectContent>
      </Select>
    </FilterField>
  );
}

function FilterChecks({ label, values, options, onToggle }: CheckField) {
  const id = useId();
  return (
    <FilterField label={label}>
      <div className="flex min-h-8 flex-wrap items-center gap-x-4 gap-y-2">
        {options.map((option) => (
          <div key={option.value} className="flex items-center gap-2">
            <Checkbox id={`${id}-${option.value}`} checked={values.includes(option.value)} onCheckedChange={() => onToggle(option.value)} />
            <Label htmlFor={`${id}-${option.value}`} className="cursor-pointer text-xs">{option.label}</Label>
          </div>
        ))}
      </div>
    </FilterField>
  );
}

export default function DashboardFilter({ version, compare, level, difficulty }: {
  version: SelectField;
  compare?: SelectField;
  level: CheckField;
  difficulty: CheckField;
}) {
  return (
    <DashboardCard>
      <div className="flex flex-wrap items-start gap-x-6 gap-y-4">
        <div className="w-full min-w-36 sm:w-auto"><FilterSelect {...version} /></div>
        {compare && <div className="w-full min-w-36 sm:w-auto"><FilterSelect {...compare} /></div>}
        <FilterChecks {...level} />
        <FilterChecks {...difficulty} />
      </div>
    </DashboardCard>
  );
}

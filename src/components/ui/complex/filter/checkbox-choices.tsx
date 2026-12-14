import { useId, type ReactNode } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Inline } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

export function CheckboxChoice({
  label,
  checked,
  onToggle,
  activeColor,
}: {
  label: ReactNode;
  checked: boolean;
  onToggle: () => void;
  activeColor?: string;
}) {
  const id = useId();
  return (
    <Inline gap="md" align="center">
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={onToggle}
        style={checked && activeColor ? { backgroundColor: activeColor, borderColor: activeColor } : undefined}
      />
      <Text as="label" htmlFor={id} variant="strong-small" cursor="pointer">
        {label}
      </Text>
    </Inline>
  );
}

export interface CheckboxChoicesProps<Value extends string | number> {
  label?: string;
  options: readonly { value: Value; label: ReactNode }[];
  selected: readonly Value[] | undefined;
  onToggle: (value: Value) => void;
  className?: string;
}

export default function CheckboxChoices<Value extends string | number>({
  label,
  options,
  selected,
  onToggle,
  className,
}: CheckboxChoicesProps<Value>) {
  return (
    <Inline role={label ? "group" : undefined} aria-label={label} gapX="xl" gapY="md" wrap align="center" className={className}>
      {options.map((option) => (
        <CheckboxChoice
          key={option.value}
          label={option.label}
          checked={selected?.includes(option.value) ?? false}
          onToggle={() => onToggle(option.value)}
        />
      ))}
    </Inline>
  );
}

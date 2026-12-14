import { useId, type ReactNode } from "react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Inline } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

export interface RadioChoice<Value extends string> {
  value: Value;
  label: ReactNode;
}

export default function RadioChoices<Value extends string>({
  label,
  value,
  options,
  onValueChange,
}: {
  label: string;
  value: Value;
  options: readonly RadioChoice<Value>[];
  onValueChange: (value: Value) => void;
}) {
  const id = useId();
  return (
    <RadioGroup
      aria-label={label}
      value={value}
      onValueChange={(nextValue) => {
        const option = options.find((item) => item.value === nextValue);
        if (option) onValueChange(option.value);
      }}
      orientation="horizontal"
      className="flex flex-wrap items-center gap-x-4 gap-y-2"
    >
      {options.map((option) => (
        <Inline key={option.value} gap="md" align="center">
          <RadioGroupItem value={option.value} id={`${id}-${option.value}`} />
          <Text as="label" htmlFor={`${id}-${option.value}`} variant="strong-small" cursor="pointer">
            {option.label}
          </Text>
        </Inline>
      ))}
    </RadioGroup>
  );
}

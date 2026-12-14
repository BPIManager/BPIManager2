import { RadioGroup } from "radix-ui";

export interface SegmentedControlProps<Value extends string = string> {
  label: string;
  value: Value;
  options: readonly { value: Value; label: string }[];
  onValueChange: (value: Value) => void;
}

export default function SegmentedControl<Value extends string>({
  label,
  value,
  options,
  onValueChange,
}: SegmentedControlProps<Value>) {
  return (
    <RadioGroup.Root
      aria-label={label}
      orientation="horizontal"
      value={value}
      onValueChange={(nextValue) => {
        const option = options.find((item) => item.value === nextValue);
        if (option) onValueChange(option.value);
      }}
      className="inline-flex w-fit max-w-full items-center gap-1 overflow-x-auto rounded-lg bg-bpim-surface-2 p-1"
    >
      {options.map((option) => (
        <RadioGroup.Item
          key={option.value}
          value={option.value}
          className="shrink-0 rounded-md border border-transparent px-3 py-1.5 text-xs font-bold text-bpim-muted hover:text-bpim-text focus-visible:outline-2 focus-visible:outline-bpim-primary data-[state=checked]:border-bpim-border data-[state=checked]:bg-bpim-bg data-[state=checked]:text-bpim-text"
        >
          {option.label}
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}

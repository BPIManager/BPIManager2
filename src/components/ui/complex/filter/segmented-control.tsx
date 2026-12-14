import { RadioGroup } from "radix-ui";

export interface SegmentedControlProps {
  label: string;
  value: string;
  options: readonly { value: string; label: string }[];
  onValueChange: (value: string) => void;
}

export default function SegmentedControl({ label, value, options, onValueChange }: SegmentedControlProps) {
  return (
    <RadioGroup.Root
      aria-label={label}
      orientation="horizontal"
      value={value}
      onValueChange={onValueChange}
      className="inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-lg bg-bpim-surface-2 p-1"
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

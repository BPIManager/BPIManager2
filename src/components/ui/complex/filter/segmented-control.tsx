import { RadioGroup } from "radix-ui";
import { cn } from "@/lib/utils";
import { filterControlFrame, filterControlText } from "./control-style";

export interface SegmentedControlProps<Value extends string = string> {
  label: string;
  value: Value;
  options: readonly { value: Value; label: string }[];
  onValueChange: (value: Value) => void;
  fullWidth?: boolean;
}

export default function SegmentedControl<Value extends string>({
  label,
  value,
  options,
  onValueChange,
  fullWidth = false,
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
      className={cn(
        filterControlFrame,
        "inline-flex max-w-full items-stretch gap-1 overflow-x-auto p-1",
        fullWidth ? "w-full" : "w-fit",
      )}
    >
      {options.map((option) => (
        <RadioGroup.Item
          key={option.value}
          value={option.value}
          className={cn(
            filterControlText,
            "flex shrink-0 items-center justify-center whitespace-nowrap rounded-md border border-transparent px-3 text-bpim-muted",
            "hover:text-bpim-text focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-bpim-primary",
            "data-[state=checked]:border-bpim-border data-[state=checked]:bg-bpim-bg data-[state=checked]:text-bpim-text",
            fullWidth && "flex-1",
          )}
        >
          {option.label}
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}

import { ToggleGroup } from "radix-ui";
import { cn } from "@/lib/utils";

export interface SegmentedOption<T extends string> {
  value: T;
  label: React.ReactNode;
}

export interface SegmentedControlProps<T extends string> {
  options: readonly SegmentedOption<T>[];
  value: T;
  onValueChange: (value: T) => void;
  /** 読み上げ用の名前（見出しが無い場所では必須） */
  label?: string;
  size?: "sm" | "md";
  /** 親の幅いっぱいに等分する */
  fill?: boolean;
  className?: string;
}

/**
 * 表示単位・期間・件数などを 1 つだけ選ぶ切り替えボタン群。選択を外すことはできない。
 */
export default function SegmentedControl<T extends string>({
  options,
  value,
  onValueChange,
  label,
  size = "sm",
  fill = false,
  className,
}: SegmentedControlProps<T>) {
  return (
    <ToggleGroup.Root
      type="single"
      value={value}
      onValueChange={(v) => v && onValueChange(v as T)}
      aria-label={label}
      className={cn(
        "inline-flex items-center gap-0.5 rounded-control bg-bpim-surface-2 p-0.5",
        fill && "flex w-full",
        className,
      )}
    >
      {options.map((opt) => (
        <ToggleGroup.Item
          key={opt.value}
          value={opt.value}
          className={cn(
            "rounded-inner font-bold whitespace-nowrap text-bpim-muted transition-colors",
            "hover:text-bpim-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bpim-primary/50",
            "data-[state=on]:bg-bpim-primary data-[state=on]:text-white",
            size === "sm" ? "px-2 py-1 text-2xs" : "px-3 py-1.5 text-xs",
            fill && "flex-1",
          )}
        >
          {opt.label}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  );
}

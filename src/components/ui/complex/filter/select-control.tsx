import type { ComponentProps, ReactNode } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: ReactNode;
  disabled?: boolean;
  className?: string;
}

export interface SelectControlProps
  extends Pick<ComponentProps<typeof Select>, "value" | "onValueChange" | "disabled"> {
  options: readonly SelectOption[];
  label?: string;
  placeholder?: string;
  id?: string;
  size?: "sm" | "default";
  tone?: "background";
  className?: string;
  itemClassName?: string;
}

export default function SelectControl({
  options,
  label,
  placeholder,
  id,
  size,
  tone,
  className,
  itemClassName,
  ...props
}: SelectControlProps) {
  const background = tone === "background" ? "bg-bpim-bg" : undefined;

  return (
    <Select {...props}>
      <SelectTrigger
        id={id}
        aria-label={label ?? placeholder}
        size={size}
        className={cn(background, className)}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent className={background}>
        {options.map(({ value, label, disabled, className }) => (
          <SelectItem
            key={value}
            value={value}
            disabled={disabled}
            className={cn(itemClassName, className)}
          >
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

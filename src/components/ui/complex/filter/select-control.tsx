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

interface SelectMenuProps
  extends Pick<ComponentProps<typeof Select>, "value" | "onValueChange" | "disabled" | "onOpenChange"> {
  label?: string;
  placeholder?: string;
  id?: string;
  size?: "sm" | "default";
  tone?: "background";
  className?: string;
}

export interface SelectControlProps extends SelectMenuProps {
  options: readonly SelectOption[];
  itemClassName?: string;
}

export function SelectMenu({
  label,
  placeholder,
  id,
  size,
  tone,
  className,
  children,
  ...props
}: SelectMenuProps & { children: ReactNode }) {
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
      <SelectContent className={background}>{children}</SelectContent>
    </Select>
  );
}

export default function SelectControl({ options, itemClassName, ...props }: SelectControlProps) {
  return (
    <SelectMenu {...props}>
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
    </SelectMenu>
  );
}

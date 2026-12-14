import { Search } from "lucide-react";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { Input } from "@/components/ui/input";
import type { ComponentProps, Ref } from "react";
import { cn } from "@/lib/utils";
import Text from "@/components/ui/complex/typography/text";

export interface SearchFieldProps extends Pick<ComponentProps<typeof Input>, "autoFocus" | "onKeyDown"> {
  label: string;
  value: string;
  placeholder?: string;
  onChange: (value: string) => void;
  pending?: boolean;
  inputRef?: Ref<HTMLInputElement>;
  className?: string;
  inputClassName?: string;
}

export default function SearchField({
  label,
  value,
  placeholder,
  onChange,
  pending = false,
  inputRef,
  className,
  inputClassName,
  autoFocus,
  onKeyDown,
}: SearchFieldProps) {
  return (
    <Text
      variant="inherit"
      as="label"
      className={cn("relative block w-full", className)}
    >
      <Text variant="inherit" as="span" className="sr-only">
        {label}
      </Text>
      <Search
        aria-hidden
        className="pointer-events-none absolute inset-s-3 top-1/2 size-4 -translate-y-1/2 text-bpim-muted"
      />
      <Input
        ref={inputRef}
        type="search"
        value={value}
        placeholder={placeholder}
        autoFocus={autoFocus}
        onKeyDown={onKeyDown}
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          "h-9 border-bpim-border bg-bpim-surface-2 ps-9 pe-9 text-base text-bpim-text placeholder:text-xs md:text-xs",
          inputClassName,
        )}
      />
      {pending && (
        <Text
          variant="inherit"
          as="span"
          aria-hidden="true"
          className="absolute end-3 top-1/2 -translate-y-1/2"
        >
          <LoadingSpinner size="sm" />
        </Text>
      )}
    </Text>
  );
}

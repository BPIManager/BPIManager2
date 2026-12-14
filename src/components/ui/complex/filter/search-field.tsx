import { Search } from "lucide-react";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { Input } from "@/components/ui/input";
import type { Ref } from "react";
import { cn } from "@/lib/utils";

export interface SearchFieldProps {
  label: string;
  value: string;
  placeholder?: string;
  onChange: (value: string) => void;
  pending?: boolean;
  inputRef?: Ref<HTMLInputElement>;
  className?: string;
  inputClassName?: string;
}

export default function SearchField({ label, value, placeholder, onChange, pending = false, inputRef, className, inputClassName }: SearchFieldProps) {
  return (
    <label className={cn("relative block w-full", className)}>
      <span className="sr-only">{label}</span>
      <Search aria-hidden className="pointer-events-none absolute inset-s-3 top-1/2 size-4 -translate-y-1/2 text-bpim-muted" />
      <Input
        ref={inputRef}
        type="search"
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={cn("h-9 border-bpim-border bg-bpim-surface-2 ps-9 pe-9 text-base text-bpim-text placeholder:text-xs md:text-xs", inputClassName)}
      />
      {pending && <span aria-hidden="true" className="absolute end-3 top-1/2 -translate-y-1/2"><LoadingSpinner size="sm" /></span>}
    </label>
  );
}

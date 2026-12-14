import { Search } from "lucide-react";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { Input } from "@/components/ui/input";

export interface SearchFieldProps {
  label: string;
  value: string;
  placeholder?: string;
  onChange: (value: string) => void;
  pending?: boolean;
}

export default function SearchField({ label, value, placeholder, onChange, pending = false }: SearchFieldProps) {
  return (
    <label className="relative block w-full">
      <span className="sr-only">{label}</span>
      <Search aria-hidden className="pointer-events-none absolute inset-s-3 top-1/2 size-4 -translate-y-1/2 text-bpim-muted" />
      <Input
        type="search"
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="h-9 border-bpim-border bg-bpim-surface-2 ps-9 pe-9 text-base text-bpim-text placeholder:text-xs md:text-xs"
      />
      {pending && <span aria-hidden="true" className="absolute end-3 top-1/2 -translate-y-1/2"><LoadingSpinner size="sm" /></span>}
    </label>
  );
}

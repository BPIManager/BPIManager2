import { useId } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export interface TextFieldProps {
  label: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  required?: boolean;
  placeholder?: string;
  disabled?: boolean;
  autoComplete?: string;
}

export default function TextField({ label, name, value, onChange, error, required, placeholder, disabled, autoComplete }: TextFieldProps) {
  const id = useId();
  const errorId = id + "-error";
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id} className="text-xs text-bpim-text">{label}</Label>
      <Input
        id={id}
        name={name}
        value={value}
        required={required}
        placeholder={placeholder}
        disabled={disabled}
        autoComplete={autoComplete}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className="border-bpim-border bg-bpim-surface-2 text-base text-bpim-text md:text-xs"
      />
      {error && <p id={errorId} className="text-xs text-bpim-danger">{error}</p>}
    </div>
  );
}

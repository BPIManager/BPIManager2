import { useId } from "react";
import { Input } from "@/components/ui/input";
import Text from "@/components/ui/complex/typography/text";
import { Stack } from "@/components/ui/complex/layout/layout";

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

export default function TextField({
  label,
  name,
  value,
  onChange,
  error,
  required,
  placeholder,
  disabled,
  autoComplete,
}: TextFieldProps) {
  const id = useId();
  const errorId = id + "-error";
  return (
    <Stack gap="md">
      <Text as="label" htmlFor={id} size="xs" color="text">
        {label}
      </Text>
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
      {error && (
        <Text id={errorId} variant="inherit" as="p" size="xs" color="danger">
          {error}
        </Text>
      )}
    </Stack>
  );
}

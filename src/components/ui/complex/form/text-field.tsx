import { useId, type ComponentProps, type ReactNode } from "react";
import { Input } from "@/components/ui/input";
import Text from "@/components/ui/complex/typography/text";
import { Stack } from "@/components/ui/complex/layout/layout";
import { cn } from "@/lib/utils";

export interface TextFieldProps extends Omit<ComponentProps<typeof Input>, "value" | "defaultValue" | "onChange"> {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: ReactNode;
  trailing?: ReactNode;
}

export default function TextField({
  label,
  value,
  onChange,
  error,
  hint,
  trailing,
  id: providedId,
  className,
  "aria-describedby": describedBy,
  ...inputProps
}: TextFieldProps) {
  const generatedId = useId();
  const id = providedId ?? generatedId;
  const messageId = id + "-message";
  const description = [describedBy, (error || hint) && messageId].filter(Boolean).join(" ");
  const input = (
    <Input
      {...inputProps}
      id={id}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      aria-invalid={error ? true : inputProps["aria-invalid"]}
      aria-describedby={description || undefined}
      className={cn("border-bpim-border bg-bpim-surface-2 text-base text-bpim-text md:text-xs", trailing && "pr-9", className)}
    />
  );

  return (
    <Stack gap="md">
      <Text as="label" htmlFor={id} variant="field-label">
        {label}
        {inputProps.required && <Text aria-hidden variant="inherit" color="danger"> *</Text>}
      </Text>
      {trailing ? (
        <div className="relative">
          {input}
          <div aria-hidden className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2">
            {trailing}
          </div>
        </div>
      ) : input}
      {(error || hint) && (
        <Text id={messageId} as="p" variant={error ? "field-error" : "field-hint"}>
          {error || hint}
        </Text>
      )}
    </Stack>
  );
}

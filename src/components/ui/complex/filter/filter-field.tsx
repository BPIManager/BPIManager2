import type { ReactNode } from "react";

export default function FilterField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <fieldset className="flex min-w-0 flex-col gap-2">
      <legend className="text-xs font-bold text-bpim-muted">{label}</legend>
      {children}
    </fieldset>
  );
}

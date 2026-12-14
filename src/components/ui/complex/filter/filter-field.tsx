import type { ReactNode } from "react";

export default function FilterField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-bpim-muted">{label}</legend>
      {children}
    </fieldset>
  );
}

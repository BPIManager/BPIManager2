import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { layoutGapClasses } from "@/components/ui/complex/layout/layout";

export default function FilterField({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <fieldset className={cn("flex min-w-0 flex-col", layoutGapClasses.md)}>
      <legend className="text-xs font-bold text-bpim-muted">{label}</legend>
      {children}
    </fieldset>
  );
}

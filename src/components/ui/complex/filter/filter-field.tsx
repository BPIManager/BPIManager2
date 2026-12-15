import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { layoutGapClasses } from "@/components/ui/complex/layout/layout";

export default function FilterField({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <fieldset className={cn("flex min-w-0 flex-col", layoutGapClasses.md, className)}>
      <legend className="pb-2 text-xs font-bold leading-4 text-bpim-muted">{label}</legend>
      {children}
    </fieldset>
  );
}

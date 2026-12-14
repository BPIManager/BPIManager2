import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function FilterChoiceButton({ selected, className, ...props }: ComponentProps<typeof Button> & { selected: boolean }) {
  return <Button
    type="button"
    variant="outline"
    className={cn("h-auto rounded-md border px-3 py-1.5 text-xs font-bold transition-colors", selected ? "border-bpim-primary bg-bpim-primary/15 text-bpim-primary" : "border-bpim-border bg-transparent text-bpim-muted hover:bg-bpim-overlay hover:text-bpim-text", className)}
    {...props}
  />;
}

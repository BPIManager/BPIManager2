import { Lock } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export default function PrivateAccountBadge({ label, size = "sm", className }: { label: string; size?: "sm" | "xs"; className?: string }) {
  return (
    <TooltipProvider><Tooltip>
      <TooltipTrigger asChild><Lock role="img" aria-label={label} className={cn("shrink-0 text-bpim-muted", size === "xs" ? "size-3" : "size-3.5", className)} /></TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip></TooltipProvider>
  );
}

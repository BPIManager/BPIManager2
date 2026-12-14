import { CLEAR_LAMP_COLORS } from "@/constants/theme/clearLampColors";
import { cn } from "@/lib/utils";

export default function ClearLamp({ state }: { state?: string | null }) {
  const label = state ?? "NO PLAY";

  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-bpim-text">
      <span aria-hidden className={cn("h-3 w-1 shrink-0 rounded-full", CLEAR_LAMP_COLORS[label] ?? CLEAR_LAMP_COLORS["NO PLAY"])} />
      {label}
    </span>
  );
}

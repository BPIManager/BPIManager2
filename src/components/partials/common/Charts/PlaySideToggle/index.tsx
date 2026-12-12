import { usePlaySide } from "@/hooks/songs/usePlaySide";
import { cn } from "@/lib/utils";
import type { PlaySide } from "@/utils/songs/laneLayout";

const SIDES: PlaySide[] = ["1P", "2P"];

/** 1P / 2P の切り替え。選んだサイドは保存され、譜面を出すすべての画面で使われる */
function PlaySideToggle({ className }: { className?: string }) {
  const [side, setSide] = usePlaySide();
  return (
    <div role="radiogroup" aria-label="プレーサイド" className={cn("inline-flex shrink-0 rounded-lg border border-bpim-border bg-bpim-bg p-0.5", className)}>
      {SIDES.map((s) => (
        <button
          key={s}
          type="button"
          role="radio"
          aria-checked={side === s}
          onClick={() => setSide(s)}
          className={cn(
            "rounded-md px-2.5 py-1 font-mono text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-bpim-primary",
            side === s ? "bg-bpim-primary text-bpim-text" : "text-bpim-muted hover:text-bpim-text",
          )}
        >
          {s}
        </button>
      ))}
    </div>
  );
}

export default PlaySideToggle;

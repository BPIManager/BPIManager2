import { usePlaySide } from "@/hooks/songs/usePlaySide";
import { cn } from "@/lib/utils";
import type { PlaySide } from "@/utils/songs/laneLayout";
import { Button } from "@/components/ui/button";

const SIDES: PlaySide[] = ["1P", "2P"];

/** 1P / 2P の切り替え。選んだサイドは保存され、譜面を出すすべての画面で使われる */
function PlaySideToggle({ className }: { className?: string }) {
  const [side, setSide] = usePlaySide();
  return (
    <div
      role="radiogroup"
      aria-label="プレーサイド"
      className={cn(
        "inline-flex shrink-0 rounded-lg border border-bpim-border bg-bpim-bg p-0.5",
        className,
      )}
    >
      {SIDES.map((s) => (
        <Button
          variant="unstyled"
          key={s}
          type="button"
          role="radio"
          aria-checked={side === s}
          onClick={() => setSide(s)}
          radius={"md"}
          paddingX={"comfortable"}
          paddingY={"xs"}
          textFamily={"mono"}
          textSize={"xs"}
          textWeight={"bold"}
          transition={"colors"}
          focusOutline={"primary"}
          background={side === s ? "primary" : undefined}
          foreground={!(side === s) ? "muted" : side === s ? "text" : undefined}
          hoverForeground={!(side === s) ? "text" : undefined}
        >
          {s}
        </Button>
      ))}
    </div>
  );
}

export default PlaySideToggle;

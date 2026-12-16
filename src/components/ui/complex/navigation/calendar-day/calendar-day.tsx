import { cn } from "@/lib/utils";

export interface CalendarDayProps {
  day: number;
  /** 記録がある日。押して選べる */
  active: boolean;
  selected: boolean;
  today: boolean;
  onClick: () => void;
}

/** カレンダーの 1 日。今日は枠と下の点、選んだ日は主色で塗る */
export default function CalendarDay({
  day,
  active,
  selected,
  today,
  onClick,
}: CalendarDayProps) {
  return (
    <button
      type="button"
      disabled={!active}
      onClick={onClick}
      className={cn(
        "relative flex h-7 w-full items-center justify-center rounded text-xs transition-colors focus-visible:outline-2 focus-visible:outline-bpim-primary",
        today && "font-bold ring-1 ring-bpim-primary/50",
        selected
          ? "bg-bpim-primary text-white hover:bg-bpim-primary/90"
          : today
            ? "text-bpim-primary"
            : active
              ? "text-bpim-text"
              : "text-bpim-subtle",
        active ? "cursor-pointer" : "cursor-default",
        active && !selected && "hover:bg-bpim-overlay",
      )}
    >
      {day}
      {today && (
        <span className="absolute bottom-0.5 left-1/2 h-0.5 w-0.5 -translate-x-1/2 rounded-full bg-bpim-primary" />
      )}
    </button>
  );
}

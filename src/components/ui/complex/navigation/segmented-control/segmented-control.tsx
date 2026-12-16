import { useRef, type ComponentType, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

export interface SegmentedOption<T extends string | number> {
  value: T;
  label: string;
  icon?: ComponentType<{ className?: string }>;
  /** ラベルの下に添える一行の説明。どれかに付けると全体が 2 行の高さになる */
  description?: string;
}

export interface SegmentedControlProps<T extends string | number> {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** グループの読み上げ名 */
  label: string;
  /** xs は枠と内側の余白を持たない細身。一覧の見出し行に置く */
  size?: "xs" | "sm" | "md";
  /** 親の幅いっぱいに等分して並べる */
  fullWidth?: boolean;
  /** アイコンだけを表示し、ラベルは読み上げ名に回す */
  iconOnly?: boolean;
  className?: string;
}

/**
 * 画面内の表示を切り替える択一ボタン群（日/週/シーズン、棒/円など）。
 * ページ遷移を伴う切り替えには AppTabs を使う。
 */
export default function SegmentedControl<T extends string | number>({
  options,
  value,
  onChange,
  label,
  size = "md",
  fullWidth = false,
  iconOnly = false,
  className,
}: SegmentedControlProps<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const described = options.some((o) => o.description);

  const move = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[
      e.key
    ];
    if (step === undefined) return;
    e.preventDefault();
    const next = (index + step + options.length) % options.length;
    onChange(options[next].value);
    refs.current[next]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn(
        "items-center gap-0.5",
        size === "xs"
          ? ""
          : "rounded-lg border border-bpim-border bg-bpim-surface-2 p-0.5",
        fullWidth ? "grid w-full" : "inline-flex",
        className,
      )}
      style={
        fullWidth
          ? { gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }
          : undefined
      }
    >
      {options.map((option, index) => {
        const selected = option.value === value;
        const Icon = option.icon;
        return (
          <button
            key={option.value}
            ref={(el) => {
              refs.current[index] = el;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={iconOnly ? option.label : undefined}
            title={iconOnly ? option.label : undefined}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(option.value)}
            onKeyDown={(e) => move(e, index)}
            className={cn(
              "inline-flex min-w-0 items-center justify-center gap-1.5 rounded-md font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bpim-primary/50",
              described
                ? "flex-col gap-0.5 px-3 py-2 text-xs"
                : size === "xs"
                  ? "h-6 px-2 text-xs"
                  : size === "sm"
                    ? "h-7 px-2.5 text-xs"
                    : "h-8 px-3 text-xs",
              iconOnly &&
                (size === "xs"
                  ? "w-6 px-0"
                  : size === "sm"
                    ? "w-7 px-0"
                    : "w-8 px-0"),
              selected
                ? "bg-bpim-primary text-white shadow-sm"
                : "text-bpim-muted hover:bg-bpim-overlay hover:text-bpim-text",
            )}
          >
            {Icon && <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden />}
            {!iconOnly && <span className="truncate">{option.label}</span>}
            {described && (
              <span className="text-xs font-normal opacity-80">
                {option.description}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export interface ThemeSwatchesProps<T extends string> {
  label: string;
  /** id は `data-theme` の値 */
  themes: readonly { id: T; label: string }[];
  value: T | null;
  onChange: (id: T) => void;
}

/** テーマの色を、総合BPIの面の2色（☆11・☆12）の丸で選ぶ。入りきらない分は横に送る */
export default function ThemeSwatches<T extends string>({
  label,
  themes,
  value,
  onChange,
}: ThemeSwatchesProps<T>) {
  const row = useRef<HTMLDivElement>(null);

  // 開いたときに、選択中の色が見える位置から始める
  useEffect(() => {
    const el = row.current;
    const picked = el?.querySelector<HTMLElement>("[aria-pressed=true]");
    if (el && picked)
      el.scrollLeft =
        picked.offsetLeft - (el.clientWidth - picked.offsetWidth) / 2;
  }, []);

  return (
    <div
      ref={row}
      role="group"
      aria-label={label}
      data-vaul-no-drag
      className="relative -mx-1 flex gap-1 overflow-x-auto overscroll-x-contain px-1 py-1"
    >
      {themes.map((theme) => {
        const isPicked = theme.id === value;
        return (
          <button
            key={theme.id}
            type="button"
            aria-label={theme.label}
            aria-pressed={isPicked}
            title={theme.label}
            onClick={() => onChange(theme.id)}
            className={cn(
              "flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 outline-none focus-visible:ring-2 focus-visible:ring-bpim-primary",
              isPicked ? "border-bpim-text" : "border-transparent",
            )}
          >
            <span
              data-theme={theme.id}
              className="flex h-7 w-7 overflow-hidden rounded-full"
            >
              {(["complement", "base"] as const).map((tone) => (
                <span
                  key={tone}
                  data-tone={tone}
                  className="bpi-hero-color flex-1 bg-(--bpi-hero)"
                />
              ))}
            </span>
          </button>
        );
      })}
    </div>
  );
}

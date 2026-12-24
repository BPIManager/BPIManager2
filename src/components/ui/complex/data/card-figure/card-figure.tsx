import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import RollingNumber from "@/components/ui/complex/data/rolling-number/rolling-number";

const TONE = {
  default: "text-bpim-text",
  primary: "text-bpim-primary",
  success: "text-bpim-success",
  warning: "text-bpim-warning",
  danger: "text-bpim-danger",
} as const;

export interface CardFigureItem {
  label: ReactNode;
  value: ReactNode;
  tone?: keyof typeof TONE;
}

export interface CardFigureProps {
  /** そのカードの結論になる値。数字は桁ごとに回る */
  value: string;
  /** 値のすぐ右に付ける単位 */
  unit?: ReactNode;
  /** 値が何の数かを言う短い文 */
  label?: ReactNode;
  /** 母数・割合・期間等の補足 */
  sub?: ReactNode;
  tone?: keyof typeof TONE;
  /** sm は、同じカードで 2 番目に出す数字 */
  size?: "sm" | "lg";
  /** 右に添える、値と見比べる項目。2 つまで */
  aside?: CardFigureItem[];
}

/** カードの結論を 1 つの大きな数字で出す行。CardHeader のすぐ下に置き、下の図がその根拠になる */
export default function CardFigure({
  value,
  unit,
  label,
  sub,
  tone = "default",
  size = "lg",
  aside,
}: CardFigureProps) {
  return (
    <div className="@container">
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <div className="flex min-w-0 flex-wrap items-end gap-x-2.5 gap-y-1.5">
          <span
            className={cn(
              "flex items-baseline gap-1 font-num leading-none font-bold",
              TONE[tone],
            )}
          >
            <span
              className={cn(
                "-my-[0.1em] tracking-tight",
                size === "sm"
                  ? "text-2xl"
                  : "text-[clamp(2rem,13cqi,2.75rem)] md:text-4xl",
              )}
            >
              <RollingNumber value={value} />
            </span>
            {unit && <span className="text-sm leading-none">{unit}</span>}
          </span>
          {(label || sub) && (
            <span className="flex min-w-0 flex-col">
              <span className="text-xs font-black text-bpim-text">{label}</span>
              {sub && <span className="text-2xs text-bpim-muted">{sub}</span>}
            </span>
          )}
        </div>
        {aside && aside.length > 0 && (
          <dl className="ml-auto flex gap-4 text-right">
            {aside.map((item, i) => (
              <div key={i} className="flex flex-col">
                <dt className="text-2xs text-bpim-muted">{item.label}</dt>
                <dd
                  className={cn(
                    "font-num text-base leading-tight font-bold tabular-nums",
                    TONE[item.tone ?? "default"],
                  )}
                >
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </div>
  );
}

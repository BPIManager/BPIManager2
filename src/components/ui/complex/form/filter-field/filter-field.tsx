import { useId, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface FilterFieldProps extends HTMLAttributes<HTMLDivElement> {
  /** 見出し。バージョン・レベル等は `filter.label.*` の翻訳を渡し、画面ごとに表記を変えない */
  label: ReactNode;
  /** 入力欄・セレクト 1 つを指すときにその id。無いとき（チェックボックス群等）は group として見出しを結ぶ */
  htmlFor?: string;
  children: ReactNode;
  className?: string;
}

/**
 * 絞り込みの 1 項目。上に見出し、下に操作を置く。見出しの文字・間隔はすべての絞り込みでこれに揃える。
 */
export default function FilterField({
  label,
  htmlFor,
  children,
  className,
  ...rest
}: FilterFieldProps) {
  const labelId = useId();
  const labelClass = "text-2xs font-bold text-bpim-muted";
  return (
    <div
      role={htmlFor ? undefined : "group"}
      aria-labelledby={htmlFor ? undefined : labelId}
      className={cn("flex min-w-0 flex-col gap-1.5", className)}
      {...rest}
    >
      {htmlFor ? (
        <label htmlFor={htmlFor} className={labelClass}>
          {label}
        </label>
      ) : (
        <span id={labelId} className={labelClass}>
          {label}
        </span>
      )}
      {children}
    </div>
  );
}

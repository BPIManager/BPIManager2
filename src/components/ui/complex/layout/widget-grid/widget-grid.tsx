import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface WidgetColumnsProps {
  children: ReactNode;
  /** 右の列。渡さなければ main だけを全幅で置く */
  aside?: ReactNode;
}

/**
 * ダッシュボードの本体と右の列を 2:1 で並べる。サイドバーの開閉で使える幅が変わるため、
 * 画面幅ではなく置かれた場所の幅で段組みを決める
 */
export function WidgetColumns({ children, aside }: WidgetColumnsProps) {
  return (
    <div className="@container">
      <div
        className={cn(
          "grid grid-cols-1 items-start gap-3 lg:gap-6",
          aside && "@min-[60rem]:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]",
        )}
      >
        <div className="@container min-w-0">{children}</div>
        {aside && (
          <aside className="flex min-w-0 flex-col gap-3 lg:gap-4">
            {aside}
          </aside>
        )}
      </div>
    </div>
  );
}

export interface WidgetGridProps extends ComponentProps<"div"> {
  /** 幅に余裕があるときの列数 */
  cols: 1 | 2;
}

/** カードの並び。1 枚が窮屈にならない幅があるときだけ 2 列にし、同じ行のカードは高さを揃える。全幅のカードは col-span-full */
export default function WidgetGrid({
  cols,
  className,
  ...props
}: WidgetGridProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-3 lg:gap-4",
        cols === 2 &&
          "@min-[37rem]:grid-cols-2 @min-[37rem]:*:flex @min-[37rem]:*:flex-col @min-[37rem]:[&>*>*:only-child]:grow",
        className,
      )}
      {...props}
    />
  );
}

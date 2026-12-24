import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import HelpTooltip from "@/components/ui/complex/feedback/help-tooltip/help-tooltip";

export interface CardHeaderProps {
  title: ReactNode;
  /** 見出しの横に ？ アイコンで出す説明。文章だけのものに限る */
  help?: ReactNode;
  /** 右側に置く操作（切り替え・ボタン等） */
  actions?: ReactNode;
  /** 見出しの下に置く補足の 1 行 */
  description?: ReactNode;
  /** 補足を見出しと同じ行に置く。入らない幅では下に折り返す */
  inline?: boolean;
  as?: "h2" | "h3" | "h4";
  className?: string;
}

/**
 * カードの見出し行。見出し・？・右側の操作を 1 行に並べ、狭い幅では操作を折り返す。
 * 外側の余白は持たないので、カード側の gap で本文との間隔を決める。
 */
export default function CardHeader({
  title,
  help,
  actions,
  description,
  inline = false,
  as: Heading = "h3",
  className,
}: CardHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-y-2",
        inline ? "gap-x-2" : "gap-x-4",
        className,
      )}
    >
      <div
        className={cn(
          "flex min-w-0",
          inline ? "flex-wrap items-baseline gap-x-2" : "flex-col gap-1",
        )}
      >
        <div className="flex items-center gap-1.5">
          <Heading className="truncate text-base font-black text-bpim-text">
            {title}
          </Heading>
          {help && <HelpTooltip>{help}</HelpTooltip>}
        </div>
        {description && (
          <p className={cn("text-bpim-muted", inline ? "text-2xs" : "text-xs")}>
            {description}
          </p>
        )}
      </div>
      {actions && (
        <div className="ml-auto flex flex-wrap items-center gap-2">
          {actions}
        </div>
      )}
    </div>
  );
}

import type { ReactNode } from "react";
import HelpTooltip from "@/components/ui/help-tooltip";
import { cn } from "@/lib/utils";
import Text from "@/components/ui/complex/typography/text";

export interface CardHeaderProps {
  title: ReactNode;
  /** 見出し横の ？ に出す説明。文章だけで足りるもの */
  help?: ReactNode;
  /** help を右端寄りのカードで開くとき "right" */
  helpAlign?: "left" | "right";
  /** 右側に置く切り替え・セレクト・ボタン */
  actions?: ReactNode;
  className?: string;
}

/**
 * カードの見出し行。左に見出しと ？、右に操作を置く。狭い幅では操作が下に回り込む。
 */
export default function CardHeader({
  title,
  help,
  helpAlign,
  actions,
  className,
}: CardHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-x-4 gap-y-2",
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-2">
        <Text
          variant="inherit"
          as="h3"
          className="truncate text-sm font-bold text-bpim-text"
        >
          {title}
        </Text>
        {help && <HelpTooltip align={helpAlign}>{help}</HelpTooltip>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}

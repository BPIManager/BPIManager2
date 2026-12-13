import type { ReactNode } from "react";
import { Popover as PopoverPrimitive } from "radix-ui";
import { HelpCircle, X } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";

export interface HelpTooltipProps {
  children: ReactNode;
  /** ？アイコンの読み上げ名。省略時は「ヘルプ」 */
  label?: string;
  /** パネルをアイコンの左右どちらに揃えるか。画面の右端に置くときは "right" */
  align?: "left" | "right";
}

/**
 * ラベル横の ？ アイコン。クリック（タップ）で文章だけの説明をパネル表示する。図や表が要る説明には使わない。
 */
export default function HelpTooltip({
  children,
  label,
  align = "left",
}: HelpTooltipProps) {
  const { t } = useTranslation();
  return (
    <PopoverPrimitive.Root>
      <PopoverPrimitive.Trigger
        aria-label={label ?? t("common.help")}
        className="inline-flex shrink-0 items-center rounded-sm text-bpim-muted transition-colors hover:text-bpim-primary focus-visible:text-bpim-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bpim-primary/50 data-[state=open]:text-bpim-primary"
      >
        <HelpCircle className="h-3.5 w-3.5" aria-hidden />
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          side="bottom"
          align={align === "right" ? "end" : "start"}
          alignOffset={-8}
          sideOffset={8}
          collisionPadding={16}
          // z-1010: Dialog(z-1005)の中で開いても手前に表示されるように
          className="relative z-1010 w-[calc(100vw-2rem)] rounded-lg border border-bpim-border bg-bpim-surface text-[11px] leading-relaxed text-bpim-text outline-none duration-100 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 sm:w-80"
        >
          <div className="flex max-h-[min(80vh,var(--radix-popover-content-available-height))] flex-col gap-3 overflow-y-auto p-4 pr-8">
            {children}
          </div>
          <PopoverPrimitive.Close
            aria-label={t("common.close")}
            className="absolute right-2 top-2 rounded-sm text-bpim-muted transition-colors hover:text-bpim-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bpim-primary/50"
          >
            <X className="h-4 w-4" aria-hidden />
          </PopoverPrimitive.Close>
          <PopoverPrimitive.Arrow className="size-2.5 -translate-y-1/2 rotate-45 border-r border-b border-bpim-border bg-bpim-surface fill-transparent" />
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}

/** HelpTooltip の中身を項目ごとに区切る小見出し付きのまとまり */
export function HelpSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-1">
      <p className="border-b border-bpim-primary/30 font-bold text-bpim-primary">
        {title}
      </p>
      {children}
    </section>
  );
}

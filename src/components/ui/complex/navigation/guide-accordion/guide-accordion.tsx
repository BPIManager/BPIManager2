import type { ComponentType, ReactNode } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";
import Surface from "@/components/ui/complex/layout/surface/surface";

const TONE = {
  default: {
    box: "border-bpim-border bg-bpim-surface-2/40",
    hover: "hover:bg-bpim-primary/5",
    badge: "accent",
    icon: "text-bpim-primary",
  },
  /** 削除・やり直しなど、取り消せない操作の案内 */
  danger: {
    box: "border-bpim-danger/40 bg-bpim-danger/5",
    hover: "hover:bg-bpim-danger/10",
    badge: "danger",
    icon: "text-bpim-danger",
  },
} as const;

export interface GuideAccordionProps {
  /** 開閉の状態を区別する値 */
  value: string;
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  title: ReactNode;
  /** 開いたときの中身。縦に gap-4 で並ぶ */
  children: ReactNode;
  tone?: keyof typeof TONE;
}

/** 取り込み方法・手順の説明を 1 つずつ畳んでおく枠。見出しの左にアイコンを丸く置く */
export default function GuideAccordion({
  value,
  icon: Icon,
  title,
  children,
  tone = "default",
}: GuideAccordionProps) {
  const style = TONE[tone];
  return (
    <Accordion
      type="single"
      collapsible
      className={cn("overflow-hidden rounded-xl border", style.box)}
    >
      <AccordionItem value={value} className="border-none">
        <AccordionTrigger
          className={cn(
            "rounded-none px-4 py-2 text-sm font-bold text-bpim-text hover:no-underline [&>svg]:text-bpim-muted",
            style.hover,
          )}
        >
          <span className="flex items-center gap-3">
            <Surface variant={style.badge} padding="xs" shape="pill">
              <Icon className={cn("h-4 w-4", style.icon)} aria-hidden />
            </Surface>
            <span>{title}</span>
          </span>
        </AccordionTrigger>
        <AccordionContent className="flex flex-col gap-4 px-4 pb-4">
          {children}
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

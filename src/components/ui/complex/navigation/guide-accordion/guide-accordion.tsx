import type { ComponentType, ReactNode } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";

export interface GuideAccordionProps {
  /** 開閉の状態を区別する値 */
  value: string;
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  title: ReactNode;
  /** 閉じたままでも選べるように添える一言 */
  description?: ReactNode;
  /** 開いたときの中身。縦に gap-4 で並ぶ */
  children: ReactNode;
}

/** 取り込み方法・手順の説明を畳んでおく 1 行。GuideGroup の中に並べる */
export default function GuideAccordion({
  value,
  icon: Icon,
  title,
  description,
  children,
}: GuideAccordionProps) {
  return (
    <Accordion type="single" collapsible>
      <AccordionItem value={value}>
        <AccordionTrigger padded>
          <span className="flex min-w-0 items-center gap-3">
            <Icon className="h-4 w-4 shrink-0 text-bpim-primary" aria-hidden />
            <span className="flex min-w-0 flex-col gap-0.5">
              <span>{title}</span>
              {description && (
                <span className="text-xs font-normal text-bpim-muted">
                  {description}
                </span>
              )}
            </span>
          </span>
        </AccordionTrigger>
        <AccordionContent padded className="flex flex-col gap-4">
          {children}
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

/** 説明のまとまり。1 枚のカードに区切り線で並べる */
export function GuideGroup({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-xs font-bold text-bpim-muted">{title}</h2>
      <DashCard
        padding="none"
        className="flex flex-col divide-y divide-bpim-border overflow-hidden"
      >
        {children}
      </DashCard>
    </section>
  );
}

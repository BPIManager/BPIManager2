import {
  useRef,
  type ComponentType,
  type MouseEvent,
  type ReactNode,
} from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { prefersReducedMotion } from "@/lib/landing/motion";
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

/** 親の残りの高さに収めて、中だけを送る一覧。開いた行の見出しを一番上へ送る */
export function GuideScroller({ children }: { children: ReactNode }) {
  const list = useRef<HTMLDivElement>(null);

  const showOpened = (e: MouseEvent) => {
    const button = (e.target as HTMLElement).closest("button[aria-expanded]");
    if (!button) return;
    // 開閉の動きが終わって高さが決まってから送る
    setTimeout(() => {
      const el = list.current;
      if (!el || button.getAttribute("aria-expanded") !== "true") return;
      el.scrollTo({
        top:
          el.scrollTop +
          button.getBoundingClientRect().top -
          el.getBoundingClientRect().top,
        behavior: prefersReducedMotion() ? "instant" : "smooth",
      });
    }, 250);
  };

  return (
    <div className="relative flex-1 overflow-hidden rounded-xl bg-bpim-bg">
      <div
        ref={list}
        className="absolute inset-0 overflow-y-auto overscroll-y-contain"
        onClick={showOpened}
      >
        {/* リンクのボタンにも、本文のリンクの下線が付くのを消す */}
        <div className="flex flex-col divide-y divide-bpim-border **:data-[slot=button]:no-underline!">
          {children}
        </div>
      </div>
    </div>
  );
}

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import { prefersReducedMotion } from "@/lib/landing/motion";
import { cn } from "@/lib/utils";

export interface SlideState {
  /** 今見えているページか */
  active: boolean;
  /** 見えているページか、その隣か */
  near: boolean;
}

export interface Slide {
  id: string;
  label: string;
  title: string;
  text?: string;
  render: (state: SlideState) => ReactNode;
}

export interface SlideSheetProps {
  open: boolean;
  title: string;
  slides: Slide[];
  labels: { skip: string; prev: string; next: string; done: string };
  /** 最後まで見たとき・スキップしたとき */
  onDone: () => void;
}

/** 横に送って読み進める面。スキップか最後のボタンでだけ閉じる */
export default function SlideSheet({
  open,
  title,
  slides,
  labels,
  onDone,
}: SlideSheetProps) {
  const [index, setIndex] = useState(0);
  const row = useRef<HTMLDivElement>(null);
  const last = slides.length - 1;

  const goTo = (i: number) => {
    const el = row.current;
    el?.scrollTo({
      left: el.clientWidth * Math.max(0, Math.min(last, i)),
      behavior: prefersReducedMotion() ? "instant" : "smooth",
    });
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    goTo(index + (e.key === "ArrowRight" ? 1 : -1));
  };

  return (
    <ResponsiveSheet
      open={open}
      dismissible={false}
      size="md"
      padded={false}
      gap={0}
      title={title}
      actions={
        index < last && (
          <Button
            variant="ghost"
            className="-my-2 h-11 px-3 text-bpim-muted"
            onClick={onDone}
          >
            {labels.skip}
          </Button>
        )
      }
      headerExtra={
        <div className="flex items-center gap-3">
          <div aria-hidden className="flex flex-1 gap-1">
            {slides.map((s, i) => (
              <span
                key={s.id}
                className={cn(
                  "h-1 flex-1 rounded-full transition-colors",
                  i <= index ? "bg-bpim-primary" : "bg-bpim-overlay",
                )}
              />
            ))}
          </div>
          <span className="font-num text-xs font-bold text-bpim-muted tabular-nums">
            {index + 1} / {slides.length}
          </span>
        </div>
      }
      footer={
        <div className="flex w-full items-center gap-3">
          <Button
            variant="secondary"
            aria-label={labels.prev}
            className="h-11 w-11"
            disabled={index === 0}
            onClick={() => goTo(index - 1)}
          >
            <ArrowLeft />
          </Button>
          <Button
            className="h-11 flex-1 font-bold"
            onClick={() => (index === last ? onDone() : goTo(index + 1))}
          >
            {index === last ? labels.done : labels.next}
            <ArrowRight />
          </Button>
        </div>
      }
    >
      <div
        ref={row}
        data-vaul-no-drag
        tabIndex={0}
        role="group"
        aria-label={title}
        className="flex shrink-0 snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto overscroll-x-contain outline-none focus-visible:ring-2 focus-visible:ring-bpim-primary/50 focus-visible:ring-inset"
        onKeyDown={onKeyDown}
        onScroll={(e) =>
          setIndex(
            Math.round(
              e.currentTarget.scrollLeft / e.currentTarget.clientWidth,
            ),
          )
        }
      >
        {slides.map((s, i) => (
          <section
            key={s.id}
            aria-hidden={i !== index}
            inert={i !== index}
            className="flex w-full min-w-0 shrink-0 snap-center snap-always flex-col gap-3 p-4"
          >
            {/* 説明の行数が違っても、下の画面の位置をそろえる */}
            <div className={cn("flex flex-col gap-0.5", s.text && "min-h-29")}>
              <span className="text-xs font-bold text-bpim-primary">
                {s.label}
              </span>
              <h3 className="text-lg font-black">{s.title}</h3>
              {s.text && (
                <p className="text-sm leading-relaxed text-pretty [word-break:auto-phrase] text-bpim-muted">
                  {s.text}
                </p>
              )}
            </div>
            {s.render({
              active: open && i === index,
              near: Math.abs(i - index) < 2,
            })}
          </section>
        ))}
      </div>
    </ResponsiveSheet>
  );
}

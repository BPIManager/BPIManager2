import type { ComponentProps, ReactNode, Ref } from "react";
import { cn } from "@/lib/utils";
import RollingNumber from "@/components/ui/complex/data/rolling-number/rolling-number";
import LiveTrail from "@/components/ui/complex/media/live-trail/live-trail";
import type { BpiTrailPoint } from "@/components/ui/complex/media/bpi-trail/bpi-trail";
import AlertDot from "@/components/ui/complex/feedback/alert-dot/alert-dot";
import PullIndicator from "./pull-indicator";
import LevelDots, { type LevelDotsProps } from "./level-dots";

export type BpiHeroTone = "base" | "complement" | "between";

export interface BpiHeroStageProps extends ComponentProps<"div"> {
  /** 読み上げ用のページの見出し */
  title: string;
  /** 面の色。base はテーマの色、complement はその補色、between は色相の中間 */
  tone: BpiHeroTone;
}

/** 総合BPIの面と、その上に重なる本文（BpiHeroSheet）を入れる土台。面の色をここで決める */
export function BpiHeroStage({
  title,
  tone,
  children,
  ...props
}: BpiHeroStageProps) {
  return (
    <div data-tone={tone} className="bpi-hero-color relative" {...props}>
      <h1 className="sr-only">{title}</h1>
      {children}
    </div>
  );
}

/** 総合BPIの面に、角丸で重なって上がってくる本文 */
export function BpiHeroSheet({ children }: { children: ReactNode }) {
  return (
    <div className="relative z-10 -mt-5 rounded-t-3xl bg-bpim-bg">
      {children}
    </div>
  );
}

export interface BpiHeroFact {
  label: string;
  value: string;
  unit: string;
}

export interface BpiHeroProps {
  ref?: Ref<HTMLElement>;
  /** 横に払ったときについてくる部分 */
  bodyRef?: Ref<HTMLDivElement>;
  label: string;
  /** まだ無いときは、桁だけを薄く出す */
  bpi?: number;
  /** 絞り込みを変えた直後で、前の条件の値を出している */
  stale?: boolean;
  levels: LevelDotsProps;
  /** 前との差（BpiHeroDelta）。1〜3 個 */
  deltas: ReactNode[];
  /** 推定順位など */
  facts: BpiHeroFact[];
  /** 右上の控えめな操作（BpiHeroAction） */
  actions: ReactNode;
  shortcuts: ReactNode;
  /** 地に描く総合BPIの推移（古い順） */
  trail?: BpiTrailPoint[];
}

const DELTA_COLS = ["grid-cols-1", "grid-cols-1", "grid-cols-2", "grid-cols-3"];

/** 総合BPIを中央に大きく出す、画面の一番上の面。本文が上がってくると、--gone に合わせて縮んで消える */
export default function BpiHero({
  ref,
  bodyRef,
  label,
  bpi,
  stale,
  levels,
  deltas,
  facts,
  actions,
  shortcuts,
  trail,
}: BpiHeroProps) {
  return (
    <section
      ref={ref}
      className="on-primary relative isolate z-0 bg-(--bpi-hero) transition-[background-color] duration-500 motion-reduce:transition-none [@media(min-height:600px)]:sticky [@media(min-height:600px)]:top-0"
    >
      <PullIndicator />
      {trail && (
        <div className="absolute inset-x-0 bottom-0 -z-10 h-1/2 overflow-hidden xl:h-full">
          <LiveTrail points={trail} />
        </div>
      )}
      <div
        className="mx-auto flex max-w-480 flex-col items-center gap-4 px-4 pt-7 pb-11 text-center xl:grid xl:grid-cols-[1fr_auto_1fr] xl:gap-10 xl:px-16 xl:pt-6"
        style={{
          opacity: "calc(1 - var(--gone, 0))",
          transform: "scale(calc(1 - var(--gone, 0) * 0.08))",
        }}
      >
        <div
          ref={bodyRef}
          className="flex flex-col items-center gap-2 xl:order-2"
        >
          {/* 払う動きも opacity を使うので、薄くするのは内側にする */}
          <div
            className={cn(
              "flex w-full flex-col items-center gap-2 transition-opacity duration-200",
              stale && "opacity-60",
            )}
          >
            <h2 className="text-sm font-black">{label}</h2>
            <span className="font-num text-[clamp(4rem,21vw,5.25rem)] leading-none font-extrabold tracking-tight md:text-[5.25rem]">
              {bpi === undefined ? (
                <span aria-hidden className="opacity-30">
                  00.00
                </span>
              ) : (
                <RollingNumber value={bpi.toFixed(2)} />
              )}
            </span>
            <LevelDots {...levels} />
            <div
              className={cn(
                "grid w-full max-w-90 divide-x divide-bpim-text/30 xl:w-90",
                DELTA_COLS[deltas.length],
              )}
            >
              {deltas}
            </div>
          </div>
        </div>
        <dl className="flex min-h-4 divide-x divide-bpim-text/30 xl:order-1 xl:justify-self-start">
          {facts.map((f) => (
            <div
              key={f.label}
              className="flex items-baseline gap-1.5 px-4 xl:flex-col xl:items-start xl:gap-0.5 xl:px-5 xl:first:pl-0"
            >
              <dt className="text-xs font-bold whitespace-nowrap">{f.label}</dt>
              <dd className="font-num text-sm leading-none font-extrabold whitespace-nowrap tabular-nums xl:text-2xl">
                <RollingNumber value={f.value} />
                <span className="ml-0.5 text-xs font-bold">{f.unit}</span>
              </dd>
            </div>
          ))}
        </dl>
        <div className="flex w-full justify-center xl:order-3 xl:w-auto xl:justify-self-end">
          {shortcuts}
        </div>
      </div>
      <div
        className="absolute inset-x-0 top-0"
        style={{ opacity: "calc(1 - var(--gone, 0))" }}
      >
        <div className="mx-auto flex max-w-480 justify-end p-2 xl:px-14">
          {actions}
        </div>
      </div>
    </section>
  );
}

export interface BpiHeroActionProps extends ComponentProps<"button"> {
  icon: ReactNode;
  label: string;
  /** 知らせることがあるときの印 */
  alert?: boolean;
}

/** 面の隅に置く、控えめな操作 */
export function BpiHeroAction({
  icon,
  label,
  alert,
  className,
  ...props
}: BpiHeroActionProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full outline-none hover:bg-bpim-overlay focus-visible:ring-2 focus-visible:ring-bpim-text [&>svg]:h-4.5 [&>svg]:w-4.5",
        className,
      )}
      {...props}
    >
      {icon}
      {alert && (
        <span className="absolute top-1.5 right-1.5">
          <AlertDot />
        </span>
      )}
    </button>
  );
}

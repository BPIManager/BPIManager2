import type { ReactNode } from "react";
import { ArrowDown, Download } from "lucide-react";
import { cn } from "@/lib/utils";
import TileLoader from "@/components/ui/complex/media/tile-loader/tile-loader";
import css from "./pull-guide.module.css";

export interface PullGuideProps {
  /** 見本の面に出す値（例: 総合BPI(☆12)・38.42） */
  label: string;
  value: string;
  /** 見本のトースト */
  toast: { title: string; detail: string };
  /** 「引く」「離す」「取り込む」の順の説明。見本の動きに合わせて明るくなる */
  steps: [ReactNode, ReactNode, ReactNode];
}

/** 画面を引っ張って更新する手順の、動く見本。ResponsiveSheet の中に置く */
export default function PullGuide({
  label,
  value,
  toast,
  steps,
}: PullGuideProps) {
  return (
    <div className={cn(css.demo, "flex flex-col gap-5")}>
      <div
        aria-hidden
        className="bpi-hero-color on-primary relative h-54 overflow-hidden rounded-2xl bg-(--bpi-hero) select-none"
      >
        <span className="absolute inset-x-0 top-4 mx-auto flex h-14 w-14 items-center justify-center text-bpim-text">
          <svg
            viewBox="0 0 56 56"
            fill="none"
            stroke="currentColor"
            strokeWidth={3}
            className="absolute inset-0 -rotate-90"
          >
            <circle cx="28" cy="28" r="26" opacity={0.2} />
            <circle
              cx="28"
              cy="28"
              r="26"
              strokeLinecap="round"
              pathLength={1}
              className={css.ring}
            />
          </svg>
          <span
            className={cn(
              css.disc,
              "relative flex h-11 w-11 items-center justify-center rounded-full",
            )}
          >
            <ArrowDown className={cn(css.arrow, "absolute h-5 w-5")} />
            <Download className={cn(css.download, "absolute h-5 w-5")} />
          </span>
        </span>

        <div className={cn(css.page, "absolute inset-0 bg-(--bpi-hero) pt-7")}>
          <div className="flex flex-col items-center gap-2 text-bpim-text">
            <span className="text-sm font-black">{label}</span>
            <span className="font-num text-6xl leading-none font-extrabold tracking-tight">
              {value}
            </span>
          </div>
          <PageSheet />
        </div>

        <span
          className={cn(
            css.finger,
            "absolute top-24 right-1/4 h-11 w-11 rounded-full border-2 border-[hsl(var(--bpim-ink))] bg-[hsl(var(--bpim-ink)/0.6)] shadow-lg",
          )}
        />

        <ToastSample {...toast} />
      </div>

      <ol className="flex flex-col gap-3">
        {steps.map((step, i) => (
          <li
            key={i}
            className={cn(css.step, "flex items-baseline gap-3 text-sm")}
          >
            <span className="w-3 shrink-0 text-center font-num text-lg leading-none font-extrabold">
              {i + 1}
            </span>
            <span className="leading-relaxed font-bold">{step}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** 本文の代わりの骨組み */
const PageSheet = () => (
  <div className="absolute inset-x-0 top-37 h-60 rounded-t-3xl bg-bpim-bg p-4">
    <div className="h-3 w-24 rounded-full bg-bpim-surface" />
    <div className="mt-3 grid grid-cols-2 gap-3">
      <div className="h-24 rounded-xl bg-bpim-surface" />
      <div className="h-24 rounded-xl bg-bpim-surface" />
    </div>
  </div>
);

const ToastSample = ({ title, detail }: PullGuideProps["toast"]) => (
  <div
    className={cn(
      css.toast,
      "absolute inset-x-4 bottom-4 flex items-center gap-3 rounded-xl border border-[hsl(var(--bpim-ink)/0.2)] px-4 py-3 text-left shadow-xl",
      "bg-bpim-surface text-[hsl(var(--bpim-ink))]",
    )}
  >
    <TileLoader />
    <span className="flex min-w-0 flex-col">
      <span className="text-xs font-bold">{title}</span>
      <span className="text-xs opacity-75">{detail}</span>
    </span>
  </div>
);

import { ArrowDown, Download } from "lucide-react";

const ICON =
  "absolute h-5 w-5 transition-[opacity,transform] duration-200 motion-reduce:transition-none";

/** 面を下へ引いたときに上から出てくる、インポートを開くまでの進み具合。--pull（0〜1）と data-armed を親から受ける */
export default function PullIndicator() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 bottom-full flex h-64 items-end justify-center bg-(--bpi-hero) pb-3 transition-[background-color] duration-500 motion-reduce:transition-none"
    >
      <span
        className="relative flex h-14 w-14 items-center justify-center"
        style={{
          opacity: "var(--pull, 0)",
          transform: "scale(calc(0.6 + var(--pull, 0) * 0.4))",
        }}
      >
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
            strokeDasharray="1"
            style={{ strokeDashoffset: "calc(1 - var(--pull, 0))" }}
          />
        </svg>
        <span className="flex h-11 w-11 items-center justify-center rounded-full transition-[background-color,color,transform] duration-200 in-data-armed:scale-110 in-data-armed:bg-bpim-text in-data-armed:text-(--bpi-hero) motion-reduce:transition-none">
          <ArrowDown
            className={`${ICON} in-data-armed:translate-y-3 in-data-armed:opacity-0`}
          />
          <Download
            className={`${ICON} -translate-y-3 opacity-0 in-data-armed:translate-y-0 in-data-armed:opacity-100`}
          />
        </span>
      </span>
    </div>
  );
}

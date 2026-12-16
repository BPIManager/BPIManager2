import type { ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { Progress, Stage } from "@/types/videoAnalysis/playback";
import { cn } from "@/lib/utils";
import ProgressView from "../ProgressView";
import DashCard from "@/components/ui/complex/dash-card";

const STEPS = ["layout", "confirm", "scan", "chart", "analyze"] as const satisfies readonly Stage[];

type Props = { stage: Stage; progress: Progress | null; fileName: string; children?: ReactNode };

/**
 * 解析の進み具合。手順を横に並べ、いまの手順の中身（プレーサイドの確認・動画を読んでいる様子）をその下に出す。
 * children はいまの手順で答えてもらう欄（プレーサイドの確認）
 */
export default function StageProgress({ stage, progress, fileName, children }: Props) {
  const { t } = useTranslation();
  const current = STEPS.findIndex((s) => s === stage);
  return (
    <DashCard as="section" className="flex flex-col gap-6 p-4 sm:p-6" aria-live="polite">
      <div className="flex min-w-0 items-baseline justify-between gap-4">
        <h2 className="min-w-0 truncate text-base font-bold">{fileName}</h2>
        <span className="shrink-0 font-mono text-xs text-bpim-muted tabular-nums">
          {Math.max(current, 0) + 1} / {STEPS.length}
        </span>
      </div>
      <ol className="grid grid-cols-5 gap-2">
        {STEPS.map((s, i) => {
          const done = i < current;
          const active = i === current;
          return (
            <li key={s} className="flex min-w-0 flex-col gap-2" aria-current={active ? "step" : undefined}>
              <span className={cn("h-1 rounded-full", done ? "bg-bpim-primary" : active ? "bg-bpim-primary/60" : "bg-bpim-surface-2")} />
              <span className={cn("hidden text-xs sm:block", active ? "font-bold text-bpim-text" : done ? "text-bpim-muted" : "text-bpim-subtle")}>
                {t(`videoAnalysis.stage.${s}`)}
              </span>
            </li>
          );
        })}
      </ol>
      {children ?? (
        <div className="flex flex-col gap-4">
          <p className="flex items-center gap-2 text-sm font-bold">
            <Loader2 className="h-4 w-4 animate-spin text-bpim-primary motion-reduce:animate-none" aria-hidden />
            {current >= 0 && t(`videoAnalysis.stage.${STEPS[current]!}`)}
          </p>
          {stage === "scan" && <ProgressView progress={progress} label={t("videoAnalysis.progress.scan")} />}
        </div>
      )}
    </DashCard>
  );
}

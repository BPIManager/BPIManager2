import { Check, Loader2 } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { Progress, Stage } from "@/types/videoAnalysis/playback";
import { cn } from "@/lib/utils";
import ProgressView from "../ProgressView";

const STEPS = ["layout", "confirm", "scan", "chart", "analyze"] as const satisfies readonly Stage[];

type Props = { stage: Stage; progress: Progress | null; fileName: string };

/** 解析の進み具合。動画を読んでいる間は、処理中のフレームと速さ・残り時間も出す */
export default function StageProgress({ stage, progress, fileName }: Props) {
  const { t } = useTranslation();
  const current = STEPS.findIndex((s) => s === stage);
  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-bpim-border bg-bpim-surface p-4" aria-live="polite">
      <p className="truncate text-xs text-bpim-muted">{fileName}</p>
      <ol className="flex flex-col gap-3">
        {STEPS.map((s, i) => {
          const done = i < current || stage === "ready";
          const active = i === current;
          return (
            <li key={s} className="flex items-center gap-2 text-sm">
              {done ? (
                <Check className="h-4 w-4 text-bpim-success" aria-hidden />
              ) : active ? (
                <Loader2 className="h-4 w-4 animate-spin text-bpim-primary motion-reduce:animate-none" aria-hidden />
              ) : (
                <span className="h-4 w-4" aria-hidden />
              )}
              <span className={cn(!done && !active && "text-bpim-muted")}>{t(`videoAnalysis.stage.${s}`)}</span>
            </li>
          );
        })}
      </ol>
      {stage === "scan" && <ProgressView progress={progress} label={t("videoAnalysis.progress.scan")} />}
    </section>
  );
}

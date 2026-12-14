import { useEffect, useId, useRef } from "react";
import { cn } from "@/lib/utils";

export interface ProgressStatusProps {
  title: string;
  steps: readonly { id: string; label: string }[];
  currentStep: string;
  percent?: number;
  metrics?: readonly { label: string; value: string }[];
  preview?: { label: string; frame: ImageBitmap | null };
}

export default function ProgressStatus({ title, steps, currentStep, percent, metrics, preview }: ProgressStatusProps) {
  const labelId = useId();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const previousFrame = useRef<ImageBitmap | null>(null);
  const frame = preview?.frame;
  const active = steps.findIndex((step) => step.id === currentStep);
  const progress = percent === undefined || !Number.isFinite(percent) ? undefined : Math.min(100, Math.max(0, percent));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!frame || !canvas || previousFrame.current === frame) return;
    canvas.getContext("2d")?.drawImage(frame, 0, 0, canvas.width, canvas.height);
    previousFrame.current = frame;
    frame.close();
  }, [frame]);

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-bpim-border bg-bpim-surface p-4">
      <div className="flex min-w-0 items-baseline justify-between gap-4">
        <h2 id={labelId} className="min-w-0 truncate text-sm font-bold text-bpim-text">{title}</h2>
        {active >= 0 && <span className="shrink-0 font-mono text-xs tabular-nums text-bpim-muted">{active + 1} / {steps.length}</span>}
      </div>
      <ol className="flex flex-wrap gap-2 text-xs text-bpim-muted">
        {steps.map((step, index) => (
          <li key={step.id} aria-current={index === active ? "step" : undefined} className="flex min-w-16 flex-1 flex-col gap-1 aria-[current=step]:font-bold aria-[current=step]:text-bpim-text">
            <span aria-hidden className={cn("h-1 rounded-full", index <= active ? "bg-bpim-primary" : "bg-bpim-surface-2")} />
            {step.label}
          </li>
        ))}
      </ol>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {preview && (
          <canvas
            ref={canvasRef}
            width={320}
            height={180}
            className="aspect-video w-full max-w-80 rounded-lg bg-black sm:w-1/2"
            role="img"
            aria-label={preview.label}
          />
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <p role="status" className="text-xs tabular-nums text-bpim-muted">
            {steps[active]?.label}{progress !== undefined && <span> {Math.round(progress)}%</span>}
          </p>
          <progress value={progress} max={100} aria-labelledby={labelId} className="h-2 w-full accent-bpim-primary" />
          {!!metrics?.length && (
            <dl className="flex flex-wrap gap-x-4 gap-y-2">
              {metrics.map(({ label, value }) => (
                <div key={label} className="flex flex-col gap-1 text-xs">
                  <dt className="text-bpim-muted">{label}</dt>
                  <dd className="font-mono tabular-nums text-bpim-text">{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
    </section>
  );
}

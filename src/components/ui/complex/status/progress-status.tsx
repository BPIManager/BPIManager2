import { useEffect, useId, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

export interface ProgressStatusProps {
  title: string;
  steps?: readonly { id: string; label: string }[];
  currentStep?: string;
  percent?: number;
  metrics?: readonly { label: string; value: string }[];
  preview?: { label: string; frame: ImageBitmap | null };
  children?: ReactNode;
  showProgress?: boolean;
  progressLabel?: string;
}

export default function ProgressStatus({
  title,
  steps = [],
  currentStep,
  percent,
  metrics,
  preview,
  children,
  showProgress = true,
  progressLabel,
}: ProgressStatusProps) {
  const labelId = useId();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const previousFrame = useRef<ImageBitmap | null>(null);
  const frame = preview?.frame;
  const active = steps.findIndex((step) => step.id === currentStep);
  const progress =
    percent === undefined || !Number.isFinite(percent)
      ? undefined
      : Math.min(100, Math.max(0, percent));
  const statusLabel = progressLabel ?? steps[active]?.label;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!frame || !canvas || previousFrame.current === frame) return;
    canvas
      .getContext("2d")
      ?.drawImage(frame, 0, 0, canvas.width, canvas.height);
    previousFrame.current = frame;
    frame.close();
  }, [frame]);

  return (
    <Stack asChild gap="xl">
      <section className="rounded-xl border border-bpim-border bg-bpim-surface p-4">
        <Inline gap="xl" align="baseline" justify="between" minWidth="0">
          <Text id={labelId} as="h2" variant="strong" minWidth="0" truncate>
            {title}
          </Text>
          {active >= 0 && (
            <Text variant="supporting" family="mono" noShrink tabular>
              {active + 1} / {steps.length}
            </Text>
          )}
        </Inline>
        {steps.length > 0 && (
          <Inline asChild wrap gap="md" align="stretch">
            <ol className="text-xs text-bpim-muted">
              {steps.map((step, index) => (
                <Stack key={step.id} asChild gap="xs">
                  <li
                    aria-current={index === active ? "step" : undefined}
                    className="min-w-16 flex-1 aria-[current=step]:font-bold aria-[current=step]:text-bpim-text"
                  >
                    <Text
                      variant="inherit"
                      as="span"
                      aria-hidden
                      className={cn(
                        "h-1 rounded-full",
                        index <= active ? "bg-bpim-primary" : "bg-bpim-surface-2",
                      )}
                    />
                    {step.label}
                  </li>
                </Stack>
              ))}
            </ol>
          </Inline>
        )}
        {children ?? <Stack gap="lg" rowAt="sm" rowAlign="center">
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
          <Stack gap="md" minWidth="0" grow>
            {(statusLabel || progress !== undefined) && (
              <Text role="status" as="p" variant="supporting" tabular>
                {statusLabel}
                {progress !== undefined && <span> {Math.round(progress)}%</span>}
              </Text>
            )}
            {showProgress && <progress
              value={progress}
              max={100}
              aria-labelledby={labelId}
              className="h-2 w-full accent-bpim-primary"
            />}
            {!!metrics?.length && (
              <Inline asChild wrap gapX="xl" gapY="md" align="stretch">
                <dl>
                  {metrics.map(({ label, value }) => (
                    <Stack key={label} textSize="xs" gap="xs">
                      <Text as="dt" variant="inherit" color="muted">
                        {label}
                      </Text>
                      <Text
                        as="dd"
                        variant="inherit"
                        family="mono"
                        tabular
                        color="text"
                      >
                        {value}
                      </Text>
                    </Stack>
                  ))}
                </dl>
              </Inline>
            )}
          </Stack>
        </Stack>}
      </section>
    </Stack>
  );
}

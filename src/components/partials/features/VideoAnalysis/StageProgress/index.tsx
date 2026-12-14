import type { ReactNode } from "react";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { Progress, Stage } from "@/types/videoAnalysis/playback";
import ProgressStatus from "@/components/ui/complex/status/progress-status";
import { useRate } from "../ProgressView/useRate";

const STEPS = ["layout", "confirm", "scan", "chart", "analyze"] as const satisfies readonly Stage[];

const clock = (seconds: number) => {
  const rounded = Math.round(seconds);
  return `${Math.floor(rounded / 60)}:${String(rounded % 60).padStart(2, "0")}`;
};

export default function StageProgress({ stage, progress, fileName, children }: {
  stage: Stage;
  progress: Progress | null;
  fileName: string;
  children?: ReactNode;
}) {
  const { t, tFormat } = useTranslation();
  const done = progress?.done ?? 0;
  const total = progress?.total ?? 0;
  const { fps, etaSec } = useRate(done, total);
  const scanning = stage === "scan";

  return (
    <ProgressStatus
      title={fileName}
      steps={STEPS.map((id) => ({ id, label: t(`videoAnalysis.stage.${id}`) }))}
      currentStep={stage}
      showProgress={scanning}
      progressLabel={scanning ? t("videoAnalysis.progress.scan") : undefined}
      percent={scanning && total ? (done / total) * 100 : undefined}
      preview={scanning ? { label: t("videoAnalysis.progress.thumbnail"), frame: progress?.thumb ?? null } : undefined}
      metrics={scanning ? [
        { label: t("videoAnalysis.progress.frames"), value: `${done} / ${total || "?"}` },
        { label: t("videoAnalysis.progress.speed"), value: fps ? `${Math.round(fps)} frame/s` : t("videoAnalysis.progress.measuring") },
        { label: t("videoAnalysis.progress.remaining"), value: etaSec !== null ? tFormat("videoAnalysis.progress.eta", { t: clock(etaSec) }) : t("videoAnalysis.progress.measuring") },
      ] : undefined}
    >
      {children}
    </ProgressStatus>
  );
}

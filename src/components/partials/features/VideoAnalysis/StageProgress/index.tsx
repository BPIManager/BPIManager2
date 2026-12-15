import type { ReactNode } from "react";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { Progress, Stage } from "@/types/videoAnalysis/playback";
import ProgressStatus from "@/components/ui/complex/status/progress-status";
import { useVideoProgressDetails } from "@/hooks/videoAnalysis/useVideoProgressDetails";

const STEPS = ["layout", "confirm", "scan", "chart", "analyze"] as const satisfies readonly Stage[];

export default function StageProgress({ stage, progress, fileName, children }: {
  stage: Stage;
  progress: Progress | null;
  fileName: string;
  children?: ReactNode;
}) {
  const { t } = useTranslation();
  const details = useVideoProgressDetails(progress);
  const scanning = stage === "scan";

  return (
    <ProgressStatus
      title={fileName}
      steps={STEPS.map((id) => ({ id, label: t(`videoAnalysis.stage.${id}`) }))}
      currentStep={stage}
      showProgress={scanning}
      progressLabel={scanning ? t("videoAnalysis.progress.scan") : undefined}
      {...(scanning ? details : {})}
    >
      {children}
    </ProgressStatus>
  );
}

import type { Progress } from "@/types/videoAnalysis/playback";
import ProgressStatus from "@/components/ui/complex/status/progress-status";
import { useVideoProgressDetails } from "@/hooks/videoAnalysis/useVideoProgressDetails";

type Props = { progress: Progress | null; label: string };

export default function ProgressView({ progress, label }: Props) {
  const details = useVideoProgressDetails(progress);
  return <ProgressStatus title={label} {...details} />;
}

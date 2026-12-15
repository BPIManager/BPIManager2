import { useEffect, useRef, useState } from "react";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { Progress } from "@/types/videoAnalysis/playback";

/** 処理の速さ（frame/s）と残り時間（秒）。直近の進み方を指数移動平均でならす */
function useRate(done: number, total: number): { fps: number | null; etaSec: number | null } {
  const last = useRef<{ done: number; at: number } | null>(null);
  const [fps, setFps] = useState<number | null>(null);
  useEffect(() => {
    const now = performance.now();
    const prev = last.current;
    last.current = { done, at: now };
    if (!prev || done <= prev.done || now <= prev.at) return;
    const v = ((done - prev.done) * 1000) / (now - prev.at);
    setFps((f) => (f === null ? v : f * 0.7 + v * 0.3));
  }, [done]);
  const etaSec = fps && fps > 0 ? Math.max(total - done, 0) / fps : null;
  return { fps, etaSec };
}

function formatTime(seconds: number) {
  const rounded = Math.round(seconds);
  return Math.floor(rounded / 60) + ":" + String(rounded % 60).padStart(2, "0");
}

export function useVideoProgressDetails(progress: Progress | null) {
  const { t, tFormat } = useTranslation();
  const done = progress?.done ?? 0;
  const total = progress?.total ?? 0;
  const { fps, etaSec } = useRate(done, total);
  const measuring = t("videoAnalysis.progress.measuring");

  return {
    percent: total ? (done / total) * 100 : undefined,
    preview: { label: t("videoAnalysis.progress.thumbnail"), frame: progress?.thumb ?? null },
    metrics: [
      { label: t("videoAnalysis.progress.frames"), value: done + " / " + (total || "?") },
      { label: t("videoAnalysis.progress.speed"), value: fps ? Math.round(fps) + " frame/s" : measuring },
      { label: t("videoAnalysis.progress.remaining"), value: etaSec !== null ? tFormat("videoAnalysis.progress.eta", { t: formatTime(etaSec) }) : measuring },
    ],
  };
}

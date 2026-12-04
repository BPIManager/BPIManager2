import { useEffect, useRef } from "react";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { Progress } from "@/types/videoAnalysis/playback";
import { useRate } from "./useRate";

type Props = { progress: Progress | null; label: string };

const clock = (sec: number) => {
  const s = Math.round(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/** 動画を処理している間の表示: 処理中のフレームの縮小画像、処理したフレーム数、速さ（frame/s）、残り時間の目安 */
export default function ProgressView({ progress, label }: Props) {
  const { t, tFormat } = useTranslation();
  const canvas = useRef<HTMLCanvasElement>(null);
  const done = progress?.done ?? 0;
  const total = progress?.total ?? 0;
  const { fps, etaSec } = useRate(done, total);
  const ratio = total ? Math.min(done / total, 1) : 0;

  // 縮小画像はキャンバスに描く（ImageBitmap は img に直接置けない）
  useEffect(() => {
    const thumb = progress?.thumb;
    const c = canvas.current;
    if (!thumb || !c) return;
    c.getContext("2d")?.drawImage(thumb, 0, 0, c.width, c.height);
    thumb.close();
  }, [progress?.thumb]);

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <canvas ref={canvas} width={320} height={180} className="aspect-video w-full max-w-80 shrink-0 rounded-lg bg-black" aria-label={t("videoAnalysis.progress.thumbnail")} />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <p className="text-xs text-bpim-muted">{label}</p>
        <div className="h-1.5 overflow-hidden rounded-full bg-bpim-surface-2">
          <div className="h-full origin-left bg-bpim-primary transition-transform duration-200 motion-reduce:transition-none" style={{ transform: `scaleX(${ratio})` }} />
        </div>
        <dl className="grid grid-cols-3 gap-2">
          <div className="flex flex-col gap-0.5">
            <dt className="text-xs text-bpim-muted">{t("videoAnalysis.progress.frames")}</dt>
            <dd className="font-mono text-sm font-bold tabular-nums">
              {done} / {total || "?"}
            </dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-xs text-bpim-muted">{t("videoAnalysis.progress.speed")}</dt>
            <dd className="font-mono text-sm font-bold tabular-nums">{fps ? `${Math.round(fps)} frame/s` : t("videoAnalysis.progress.measuring")}</dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-xs text-bpim-muted">{t("videoAnalysis.progress.remaining")}</dt>
            <dd className="font-mono text-sm font-bold tabular-nums">{etaSec !== null ? tFormat("videoAnalysis.progress.eta", { t: clock(etaSec) }) : t("videoAnalysis.progress.measuring")}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

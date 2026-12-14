import { useEffect, useRef } from "react";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { Progress } from "@/types/videoAnalysis/playback";
import { useRate } from "./useRate";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Grid } from "@/components/ui/complex/layout/layout";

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
    <Stack gap="lg" rowAt="sm" rowAlign="center">
      <canvas
        ref={canvas}
        width={320}
        height={180}
        className="aspect-video w-full max-w-80 shrink-0 rounded-lg bg-black"
        aria-label={t("videoAnalysis.progress.thumbnail")}
      />
      <Stack gap="md" minWidth="0" grow>
        <Text as="p" variant="supporting">
          {label}
        </Text>
        <div className="h-1.5 overflow-hidden rounded-full bg-bpim-surface-2">
          <div
            className="h-full origin-left bg-bpim-primary transition-transform duration-200 motion-reduce:transition-none"
            style={{ transform: `scaleX(${ratio})` }}
          />
        </div>
        <Grid asChild columns={3} gap="md">
          <dl>
            <Stack gap="micro">
              <Text as="dt" variant="inherit" size="xs" color="muted">
                {t("videoAnalysis.progress.frames")}
              </Text>
              <Text
                as="dd"
                variant="inherit"
                family="mono"
                size="sm"
                weight="bold"
                tabular
              >
                {done} / {total || "?"}
              </Text>
            </Stack>
            <Stack gap="micro">
              <Text as="dt" variant="inherit" size="xs" color="muted">
                {t("videoAnalysis.progress.speed")}
              </Text>
              <Text
                as="dd"
                variant="inherit"
                family="mono"
                size="sm"
                weight="bold"
                tabular
              >
                {fps
                  ? `${Math.round(fps)} frame/s`
                  : t("videoAnalysis.progress.measuring")}
              </Text>
            </Stack>
            <Stack gap="micro">
              <Text as="dt" variant="inherit" size="xs" color="muted">
                {t("videoAnalysis.progress.remaining")}
              </Text>
              <Text
                as="dd"
                variant="inherit"
                family="mono"
                size="sm"
                weight="bold"
                tabular
              >
                {etaSec !== null
                  ? tFormat("videoAnalysis.progress.eta", { t: clock(etaSec) })
                  : t("videoAnalysis.progress.measuring")}
              </Text>
            </Stack>
          </dl>
        </Grid>
      </Stack>
    </Stack>
  );
}

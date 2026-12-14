import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/common/useTranslation";
import { useVideoFrame } from "@/hooks/videoAnalysis/useVideoFrame";
import { posToMs } from "@bpim/textage";
import { noteY } from "@/lib/videoAnalysis/export/overlay/marks";
import { JUDGE_COLOR } from "@/lib/videoAnalysis/export/palette";
import {
  dragSpeed,
  scaleSpeed,
  shiftFrames,
  spanIndexAt,
  type FrameTune,
} from "@/lib/videoAnalysis/export/tune";
import { laneKnown, noteScreenLane } from "@/lib/videoAnalysis/lanes/timeline";
import { PROFILES } from "@/lib/videoAnalysis/video/profiles";
import { cn } from "@/lib/utils";
import type { PlaybackResult } from "@/types/videoAnalysis/playback";
import type { ScanResult } from "@/types/videoAnalysis/video";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Grid, Inline } from "@/components/ui/complex/layout/layout";

type Props = {
  file: File;
  scan: ScanResult;
  result: PlaybackResult;
  /** 自動で求めた値 */
  auto: FrameTune;
  tune: FrameTune;
  onTune: (t: FrameTune) => void;
  disabled?: boolean;
};

/** 「枠を上へ・下へ」1 回で動かす量（基準の座標の px） */
const SHIFT_PX = 2;
/** 矢印キー 1 回で変える速さ */
const KEY_SCALE = 1.01;

/** 映像の時刻 → 「1:23.4」 */
const clock = (ms: number) => {
  const s = Math.max(0, ms) / 1000;
  return `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, "0")}`;
};

/**
 * 落ちてくる枠の位置を、動画のフレームの上で確かめて手で合わせる。
 * 枠を上下にドラッグすると、その時刻の速さの区間の速さが変わる（判定ラインはそのままで、枠と判定ラインの距離が伸び縮みする）
 */
export default function FrameTuner({
  file,
  scan,
  result,
  auto,
  tune,
  onTune,
  disabled,
}: Props) {
  const { t: tr, tFormat } = useTranslation();
  const { chart, analysis, mapping } = result;
  const layout = scan.layout;
  const { s, dx, dy } = layout.transform;
  const judgeY = mapping.judgeLineY;

  // 映すのはレーンの所だけ（基準の座標 → 動画の画素）
  const crop = useMemo(() => {
    const lanes = PROFILES[layout.profile].lanes;
    const x0 = Math.min(...lanes.map((l) => l[0])) - 24;
    const x1 = Math.max(...lanes.map((l) => l[1])) + 24;
    const y0 = Math.max(0, layout.laneTopY - 24);
    const y1 = judgeY + 36;
    return {
      x: x0 * s + dx,
      y: y0 * s + dy,
      w: (x1 - x0) * s,
      h: (y1 - y0) * s,
    };
  }, [layout, judgeY, s, dx, dy]);

  const notes = useMemo(
    () =>
      chart.notes
        .filter((n) => laneKnown(n, mapping))
        .map((n) => ({
          lane: noteScreenLane(n, mapping),
          abs: n.abs,
          judge: analysis.judged.get(n.index)?.judge ?? "pg",
        }))
        .sort((a, b) => a.abs - b.abs),
    [chart, analysis, mapping],
  );
  const range = useMemo(() => {
    const first = notes[0]
      ? posToMs(chart.tempo, notes[0].abs) + analysis.offsetMs
      : 0;
    const last = notes.length
      ? posToMs(chart.tempo, notes[notes.length - 1]!.abs) + analysis.offsetMs
      : 0;
    return { from: Math.max(0, first - 2000), to: last };
  }, [notes, chart.tempo, analysis.offsetMs]);
  // 最初に見せる時刻: 取りこぼしたノーツが、画面の上の方にある所
  const [time, setTime] = useState(() => {
    const miss = notes.find((n) => n.judge !== "pg");
    return miss
      ? posToMs(chart.tempo, miss.abs) + analysis.offsetMs - 500
      : (range.from + range.to) / 2;
  });

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frame = useVideoFrame(file, time);

  const draw = useCallback(() => {
    const c = canvasRef.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, c.width, c.height);
    if (frame)
      ctx.drawImage(
        frame,
        crop.x,
        crop.y,
        crop.w,
        crop.h,
        0,
        0,
        c.width,
        c.height,
      );
    // 基準の座標で描く
    ctx.setTransform(s, 0, 0, s, dx - crop.x, dy - crop.y);
    const lanes = PROFILES[layout.profile].lanes;
    const scene = {
      tempo: chart.tempo,
      offsetMs: analysis.offsetMs,
      speeds: tune.speeds,
      judgeLineY: judgeY,
    };
    for (const n of notes) {
      const y = noteY(scene, n.abs - tune.judgeLead, time);
      if (y > judgeY + 12) continue;
      if (y < layout.laneTopY - 16) break;
      const [x0, x1] = lanes[n.lane]!;
      ctx.beginPath();
      ctx.roundRect(x0 - 4, y - 13, x1 - x0 + 9, 20, 5);
      ctx.lineWidth = 2.5;
      ctx.strokeStyle =
        n.judge === "pg" ? "rgba(255,255,255,0.6)" : JUDGE_COLOR[n.judge];
      ctx.stroke();
    }
  }, [
    frame,
    crop,
    s,
    dx,
    dy,
    layout,
    chart.tempo,
    analysis.offsetMs,
    tune,
    judgeY,
    notes,
    time,
  ]);

  useEffect(() => draw(), [draw]);

  // ドラッグ: 始めた所の高さから、いまの高さへ枠を動かす
  const drag = useRef<{ y: number; base: FrameTune } | null>(null);
  const baseY = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return (crop.y + ((e.clientY - r.top) * crop.h) / r.height - dy) / s;
  };

  const span = spanIndexAt(tune.speeds, time);
  const percent = Math.round(
    (tune.speeds[span]!.pxPerPos / auto.speeds[span]!.pxPerPos) * 100,
  );
  const changed = tune !== auto;
  const step = (d: number) =>
    setTime((v) => Math.min(range.to, Math.max(range.from, v + d)));

  return (
    <Stack gap="lg" radius="card" surface="raised" padding="lg">
      <Stack gap="xs">
        <Text variant="inherit" as="p" size="xs" weight="bold">
          {tr("videoAnalysis.export.tune.title")}
        </Text>
        <Text as="p" variant="supporting">
          {tr("videoAnalysis.export.tune.desc")}
        </Text>
      </Stack>
      <Grid smTemplateColumns="sidebar-240" gap="xl" align="start">
        <canvas
          ref={canvasRef}
          width={Math.round(crop.w)}
          height={Math.round(crop.h)}
          tabIndex={disabled ? -1 : 0}
          role="img"
          aria-label={tr("videoAnalysis.export.tune.canvas")}
          className={cn(
            "w-full touch-none rounded-lg bg-black outline-none focus-visible:ring-2 focus-visible:ring-bpim-primary",
            disabled ? "opacity-60" : "cursor-ns-resize",
          )}
          onPointerDown={(e) => {
            if (disabled) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = { y: baseY(e), base: tune };
          }}
          onPointerMove={(e) => {
            if (drag.current)
              onTune(
                dragSpeed(
                  drag.current.base,
                  time,
                  judgeY,
                  drag.current.y,
                  baseY(e),
                ),
              );
          }}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
          onKeyDown={(e) => {
            if (disabled) return;
            if (e.key === "ArrowUp" || e.key === "ArrowDown") {
              e.preventDefault();
              onTune(
                scaleSpeed(
                  tune,
                  time,
                  e.key === "ArrowUp" ? KEY_SCALE : 1 / KEY_SCALE,
                ),
              );
            } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
              e.preventDefault();
              step(e.key === "ArrowLeft" ? -100 : 100);
            }
          }}
        />
        <Stack gap="xl" minWidth="0">
          <Stack asChild gap="md" textSize="xs">
            <Text as="label" variant="inherit">
              <Inline asChild gap="md" align="center" justify="between">
                <span>
                  <Text variant="inherit" color="muted">
                    {tr("videoAnalysis.export.tune.time")}
                  </Text>
                  <Text variant="inherit" family="mono" tabular>
                    {clock(time)}
                  </Text>
                </span>
              </Inline>
              <Inline asChild gap="xs" align="center">
                <span>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={tr("videoAnalysis.export.tune.back")}
                    onClick={() => step(-1000)}
                  >
                    <ChevronLeft aria-hidden />
                  </Button>
                  <input
                    type="range"
                    min={range.from}
                    max={range.to}
                    step={50}
                    value={time}
                    onChange={(e) => setTime(Number(e.target.value))}
                    className="w-full accent-bpim-primary"
                  />
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={tr("videoAnalysis.export.tune.forward")}
                    onClick={() => step(1000)}
                  >
                    <ChevronRight aria-hidden />
                  </Button>
                </span>
              </Inline>
            </Text>
          </Stack>

          {tune.speeds.length > 1 && (
            <Stack gap="md">
              <Text variant="supporting">
                {tr("videoAnalysis.export.tune.spans")}
              </Text>
              <Inline gap="sm" wrap align="stretch">
                {tune.speeds.map((sp, i) => {
                  const to = tune.speeds[i + 1]?.fromMs ?? range.to;
                  const from = Math.max(sp.fromMs, range.from);
                  return (
                    <Button
                      key={i}
                      size="xs"
                      variant={i === span ? "default" : "outline"}
                      aria-pressed={i === span}
                      onClick={() => setTime(Math.min(to - 500, from + 1500))}
                    >
                      <Text variant="inherit" family="mono" tabular>
                        {clock(from)}–{clock(to)}
                      </Text>
                    </Button>
                  );
                })}
              </Inline>
            </Stack>
          )}

          <Stack textSize="xs" gap="md">
            <Inline asChild gap="md" align="center" justify="between">
              <span>
                <Text variant="inherit" color="muted">
                  {tr("videoAnalysis.export.tune.speed")}
                </Text>
                <Text variant="inherit" family="mono" tabular>
                  {tFormat("videoAnalysis.export.tune.percent", { n: percent })}
                </Text>
              </span>
            </Inline>
            <Inline gap="md" wrap align="stretch">
              <Button
                variant="outline"
                size="sm"
                disabled={disabled}
                onClick={() => onTune(shiftFrames(tune, time, -SHIFT_PX))}
              >
                <ArrowUp aria-hidden />
                {tr("videoAnalysis.export.tune.up")}
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={disabled}
                onClick={() => onTune(shiftFrames(tune, time, SHIFT_PX))}
              >
                <ArrowDown aria-hidden />
                {tr("videoAnalysis.export.tune.down")}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                disabled={disabled || !changed}
                onClick={() => onTune(auto)}
              >
                <RotateCcw aria-hidden />
                {tr("videoAnalysis.export.tune.reset")}
              </Button>
            </Inline>
          </Stack>
        </Stack>
      </Grid>
    </Stack>
  );
}

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { posToMs } from "@bpim/textage";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/common/useTranslation";
import { useVideoFrame } from "@/hooks/videoAnalysis/useVideoFrame";
import { autoStatsRect } from "@/lib/videoAnalysis/export/overlay/stats";
import { bgaOf } from "@/lib/videoAnalysis/export/plan";
import {
  gripAt,
  gripCursor,
  resizeTo,
  type Grip,
} from "@/lib/videoAnalysis/export/statsPlace";
import type { PlaybackResult } from "@/types/videoAnalysis/playback";
import type { Rect, ScanResult } from "@/types/videoAnalysis/video";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

type Props = {
  file: File;
  scan: ScanResult;
  result: PlaybackResult;
  /** 統計のパネルの枠（基準の座標）。null なら自動 */
  value: Rect | null;
  onChange: (r: Rect | null) => void;
  disabled?: boolean;
};

/** 確認に使う画像の縮小率（動画の画素に対して） */
const PREVIEW_SCALE = 0.5;
/** 矢印キー 1 回で動かす量（基準の座標の px） */
const KEY_STEP = 10;
const SIZES = { min: 50, max: 150, step: 5 };
/** 辺・角を掴める距離（画面の px） */
const GRIP_PX = 10;
/** 角の四角の大きさ（確認用の画像の px） */
const HANDLE = 12;

/**
 * 統計のパネルを置く位置と大きさを、動画のフレームの上で決める。
 * 枠の中をドラッグするか矢印キーで動かし、辺・角をドラッグするかスライダーで大きさを変える（縦横比は保つ）
 */
export default function StatsPlacer({
  file,
  scan,
  result,
  value,
  onChange,
  disabled,
}: Props) {
  const { t, tFormat } = useTranslation();
  const { s, dx, dy } = scan.layout.transform;
  const auto = useMemo(() => autoStatsRect(bgaOf(scan)), [scan]);
  const rect = value ?? auto;
  const percent = Math.round((rect.w / auto.w) * 100);

  // 曲の中ほど（曲の動画が流れている所）のフレームを映す
  const timeMs = useMemo(() => {
    const { chart, analysis } = result;
    const mid = chart.notes[chart.notes.length >> 1];
    return mid
      ? posToMs(chart.tempo, mid.abs) + analysis.offsetMs
      : scan.durationMs / 2;
  }, [result, scan.durationMs]);
  const frame = useVideoFrame(file, timeMs);

  // 動画の画面全体（基準の座標）。枠はこの中に収める
  const bounds = useMemo(
    () => ({ x: -dx / s, y: -dy / s, w: scan.width / s, h: scan.height / s }),
    [dx, dy, s, scan.width, scan.height],
  );
  const clamp = useCallback(
    (r: Rect): Rect => ({
      ...r,
      x: Math.min(Math.max(r.x, bounds.x), bounds.x + bounds.w - r.w),
      y: Math.min(Math.max(r.y, bounds.y), bounds.y + bounds.h - r.h),
    }),
    [bounds],
  );

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const width = Math.round(scan.width * PREVIEW_SCALE);
  const height = Math.round(scan.height * PREVIEW_SCALE);

  useEffect(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, width, height);
    if (frame) ctx.drawImage(frame, 0, 0, width, height);
    // 基準の座標 → 確認用の画像
    const k = s * PREVIEW_SCALE;
    const x = rect.x * k + dx * PREVIEW_SCALE;
    const y = rect.y * k + dy * PREVIEW_SCALE;
    ctx.fillStyle = "rgba(8,11,18,0.55)";
    ctx.fillRect(x, y, rect.w * k, rect.h * k);
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#3b82f6";
    ctx.strokeRect(x, y, rect.w * k, rect.h * k);
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 20px sans-serif";
    ctx.textBaseline = "top";
    ctx.fillText(t("videoAnalysis.export.place.label"), x + 12, y + 12);
    ctx.fillStyle = "#3b82f6";
    for (const [hx, hy] of [
      [x, y],
      [x + rect.w * k, y],
      [x, y + rect.h * k],
      [x + rect.w * k, y + rect.h * k],
    ] as const)
      ctx.fillRect(hx - HANDLE / 2, hy - HANDLE / 2, HANDLE, HANDLE);
  }, [frame, rect, s, dx, dy, width, height, t]);

  // 指の位置（画面の座標）→ 基準の座標
  const toRef = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const vx = ((e.clientX - r.left) / r.width) * scan.width;
    const vy = ((e.clientY - r.top) / r.height) * scan.height;
    return {
      x: (vx - dx) / s,
      y: (vy - dy) / s,
      tol: (GRIP_PX * scan.width) / (r.width * s),
    };
  };
  const drag = useRef<{ grip: Grip; x: number; y: number; base: Rect } | null>(
    null,
  );
  const [hover, setHover] = useState<Grip | null>(null);

  const resize = (p: number) => {
    const w = (auto.w * p) / 100;
    onChange(clamp({ ...rect, w, h: (auto.h * w) / auto.w }));
  };

  return (
    <Surface display="flex" variant="tint" padding="md" direction="col" gap={3}>
      <Flex direction="col" gap={1}>
        <Text as="p" textStyle="bodyStrong">
          {t("videoAnalysis.export.place.title")}
        </Text>
        <Text as="p" textStyle="body" tone="muted">
          {t("videoAnalysis.export.place.desc")}
        </Text>
      </Flex>
      <Grid
        align="start"
        gap={4}
        cols={{ sm: "[minmax(0,2fr)_minmax(0,1fr)]" }}
      >
        <Box
          asChild
          w="full"
          touch="none"
          rounded="lg"
          bg="black"
          outline="none"
          opacity={disabled ? 60 : undefined}
          _focusVisible={{ ring: 2, ringColor: "bpim-primary" }}
        >
          <canvas
            ref={canvasRef}
            width={width}
            height={height}
            tabIndex={disabled ? -1 : 0}
            role="img"
            aria-label={t("videoAnalysis.export.place.canvas")}
            style={{ cursor: disabled ? "default" : gripCursor(hover) }}
            onPointerDown={(e) => {
              if (disabled) return;
              const p = toRef(e);
              const grip = gripAt(rect, p, p.tol);
              if (!grip) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = { grip, x: p.x, y: p.y, base: rect };
            }}
            onPointerMove={(e) => {
              const d = drag.current;
              const p = toRef(e);
              if (!d) {
                const g = disabled ? null : gripAt(rect, p, p.tol);
                if (g !== hover) setHover(g);
                return;
              }
              if (d.grip === "move")
                onChange(
                  clamp({
                    ...d.base,
                    x: d.base.x + p.x - d.x,
                    y: d.base.y + p.y - d.y,
                  }),
                );
              else
                onChange(
                  resizeTo(
                    d.base,
                    d.grip,
                    p,
                    (auto.w * SIZES.min) / 100,
                    (auto.w * SIZES.max) / 100,
                    bounds,
                  ),
                );
            }}
            onPointerUp={() => (drag.current = null)}
            onPointerCancel={() => (drag.current = null)}
            onPointerLeave={() => setHover(null)}
            onKeyDown={(e) => {
              if (disabled) return;
              const step: Record<string, [number, number]> = {
                ArrowLeft: [-1, 0],
                ArrowRight: [1, 0],
                ArrowUp: [0, -1],
                ArrowDown: [0, 1],
              };
              const d = step[e.key];
              if (!d) return;
              e.preventDefault();
              onChange(
                clamp({
                  ...rect,
                  x: rect.x + d[0] * KEY_STEP,
                  y: rect.y + d[1] * KEY_STEP,
                }),
              );
            }}
          />
        </Box>
        <Flex minW={0} direction="col" gap={4}>
          <Flex as="label" direction="col" gap={2} textStyle="body">
            <Flex as="span" align="center" justify="between" gap={2}>
              <Text tone="muted">{t("videoAnalysis.export.place.size")}</Text>
              <Text numeric>
                {tFormat("videoAnalysis.export.place.percent", { n: percent })}
              </Text>
            </Flex>
            <Box asChild w="full" accent="bpim-primary">
              <input
                type="range"
                min={SIZES.min}
                max={SIZES.max}
                step={SIZES.step}
                value={percent}
                disabled={disabled}
                onChange={(e) => resize(Number(e.target.value))}
              />
            </Box>
          </Flex>
          <Box asChild self="start">
            <Button
              variant="ghost"
              size="sm"
              disabled={disabled || value === null}
              onClick={() => onChange(null)}
            >
              <RotateCcw aria-hidden />
              {t("videoAnalysis.export.place.reset")}
            </Button>
          </Box>
        </Flex>
      </Grid>
    </Surface>
  );
}

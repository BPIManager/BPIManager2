import { formatDelta, type DeltaWords } from "@/lib/videoAnalysis/analysis/timing";
import type { Judge } from "@/types/videoAnalysis/domain";
/**
 * 動画に重ねる要素の共通の見た目。どの要素も「薄い暗色の面 + 細い縁 + 角丸」に揃え、
 * 数字は白、ラベルは灰、判定の色は小さな点と細い線にだけ使う（色で塗りつぶさない）
 */

export const FONT = `"Noto Sans JP", "Yu Gothic UI", "Hiragino Sans", system-ui, sans-serif`;

export const INK = "#f2f4f8";
export const MUTED = "rgba(226,232,240,0.62)";
export const FAINT = "rgba(226,232,240,0.28)";
export const PANEL_FILL = "rgba(8,11,18,0.58)";
export const PANEL_EDGE = "rgba(255,255,255,0.10)";

export const font = (size: number, weight = 600) => `${weight} ${size}px ${FONT}`;

/** 角丸の面（パネル・札の下地） */
export function panel(ctx: OffscreenCanvasRenderingContext2D, x: number, y: number, w: number, h: number, r = 10, fill = PANEL_FILL) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = PANEL_EDGE;
  ctx.stroke();
}

/** 色の点（判定の凡例・行頭） */
export function dot(ctx: OffscreenCanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

/** 文字を描いて、右端の x を返す */
export function text(ctx: OffscreenCanvasRenderingContext2D, s: string, x: number, y: number, size: number, color = INK, weight = 600): number {
  ctx.font = font(size, weight);
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
  return x + ctx.measureText(s).width;
}

/** 右揃えの数字 */
export function num(ctx: OffscreenCanvasRenderingContext2D, s: string, right: number, y: number, size: number, color = INK, weight = 700) {
  ctx.font = font(size, weight);
  ctx.fillStyle = color;
  ctx.textAlign = "right";
  ctx.fillText(s, right, y);
  ctx.textAlign = "left";
}

/** 「{n}小節」のような文字の {名前} を埋める */
export const fmt = (template: string, params: Record<string, string | number>): string =>
  template.replace(/\{(\w+)\}/g, (_, k: string) => String(params[k] ?? ""));

/** 画面のレーンの名前（皿・鍵盤 n） */
export const laneLabel = (lane: number, labels: { scratch: string; key: string }): string => (lane === 0 ? labels.scratch : fmt(labels.key, { n: lane }));

/** 推定のずれの表記（「約」付き）。見逃し POOR は判定窓を過ぎてから出るので付けない */
export const msLabel = (n: { judge: Judge; deltaMs: number }, words: DeltaWords): string => formatDelta(n.judge, n.deltaMs, words);

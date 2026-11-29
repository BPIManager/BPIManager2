import type { ClipOptions, OverlayLabels, Scene, SceneNote } from "@/types/videoAnalysis/export";
import { JUDGE_COLOR } from "./palette";
import { dot, fmt, font, INK, laneLabel, MUTED, panel, text } from "./overlay/kit";

/** ミス集の 1 本（映像の時刻 ms）と、その中のミス */
export type ClipRange = { startMs: number; endMs: number; notes: SceneNote[] };

/** ミス（と GOOD）の前後を切り出す範囲。近いものは 1 本にまとめる */
export function planClips(scene: Scene, opt: ClipOptions, durationMs: number): ClipRange[] {
  const targets = scene.notes.filter((n) => n.judge === "bd" || n.judge === "poor" || (opt.good && n.judge === "gd"));
  const out: ClipRange[] = [];
  for (const n of targets) {
    const s = Math.max(0, n.hitMs - opt.padMs);
    const e = Math.min(durationMs, n.hitMs + opt.padMs);
    const last = out[out.length - 1];
    if (last && s <= last.endMs) {
      last.endMs = Math.max(last.endMs, e);
      last.notes.push(n);
    } else out.push({ startMs: s, endMs: e, notes: [n] });
  }
  return out;
}

const JUDGE_NAME = { pg: "PGREAT", gr: "GREAT", gd: "GOOD", bd: "BAD", poor: "POOR" } as const;

/** 字幕の 1 行（「45小節 3拍目 / 鍵盤6 / POOR」） */
export function captionOf(n: SceneNote, labels: OverlayLabels): string {
  const beat = +(1 + n.pos / 32).toFixed(2);
  const ms = n.judge === "poor" ? "" : ` (${n.deltaMs > 0 ? "+" : ""}${Math.round(n.deltaMs)}ms)`;
  const timing = n.timing === "fast" ? " FAST" : n.timing === "slow" ? " SLOW" : "";
  return `${fmt(labels.measure, { n: n.measure })} ${fmt(labels.beat, { n: beat })} / ${laneLabel(n.lane, labels)} / ${JUDGE_NAME[n.judge]}${timing}${ms}`;
}

/** 切り出した映像の上に、字幕（その 1 本に入るミスの一覧）と、何本目かを描く（座標は基準の配置） */
export function drawCaption(ctx: OffscreenCanvasRenderingContext2D, scene: Scene, clip: ClipRange, i: number, total: number, rate: number) {
  const { s, dx, dy } = scene.transform;
  ctx.save();
  ctx.setTransform(s, 0, 0, s, dx, dy);
  ctx.textBaseline = "alphabetic";
  const x = scene.bga.x + 24;
  const y = scene.bga.y + 24;
  ctx.font = font(26, 800);
  const w = Math.max(...clip.notes.map((n) => ctx.measureText(captionOf(n, scene.labels)).width), 300) + 64;
  const h = 58 + clip.notes.length * 38;
  panel(ctx, x, y, w, h, 14, "rgba(8,11,18,0.82)");
  text(ctx, fmt(scene.labels.clipTitle, { i: i + 1, total }), x + 22, y + 32, 15, MUTED, 700);
  text(ctx, fmt(scene.labels.clipRate, { rate }), x + w - 90, y + 32, 15, MUTED, 600);
  clip.notes.forEach((n, k) => {
    const ly = y + 70 + k * 38;
    dot(ctx, x + 28, ly - 9, 6, JUDGE_COLOR[n.judge]);
    text(ctx, captionOf(n, scene.labels), x + 44, ly, 26, INK, 800);
  });
  ctx.restore();
}

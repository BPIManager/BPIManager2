import type { Scene } from "@/types/videoAnalysis/export";
import { TIMING_COLOR } from "../palette";
import { percent, sceneRate } from "./elementRate";
import { FAINT, font, INK, MUTED, panel, text } from "./kit";

/** 設計上の大きさ。曲の動画の枠に合わせて拡大縮小する */
const W = 560;
const H = 430;
const PAD = 24;
/** 全体よりこれ以上低い要素は、色を変える */
const LOW_GAP = 0.03;
const LOW_COLOR = "#ff6b73";
const BAR_COLOR = "rgba(226,232,240,0.55)";

/** 全体と要素ごとの EX スコア率の横棒。縦の線は全体の値。描き終えた下の y を返す */
function drawElements(ctx: OffscreenCanvasRenderingContext2D, scene: Scene, y: number): number {
  const total = sceneRate(scene.notes) ?? 0;
  const rows = [
    { label: scene.labels.total, rate: total },
    ...scene.elements.map((e) => ({ label: e.label, rate: sceneRate(scene.notes.filter((n) => e.notes.has(n.index))) ?? 0 })),
  ];
  // 差が見えるよう、軸は 0 からではなく、いちばん低い値の少し下から
  const floor = Math.max(0, Math.floor((Math.min(...rows.map((r) => r.rate)) - 0.1) * 10) / 10);
  const left = PAD + 140;
  const width = W - PAD - 68 - left;
  const xOf = (rate: number) => left + (width * (rate - floor)) / (1 - floor);
  rows.forEach((r, i) => {
    const top = y + i * 28;
    const color = i === 0 ? INK : total - r.rate >= LOW_GAP ? LOW_COLOR : BAR_COLOR;
    ctx.font = font(15, 700);
    ctx.fillStyle = INK;
    ctx.fillText(r.label, PAD, top + 15, 130);
    ctx.fillStyle = "rgba(255,255,255,0.07)";
    ctx.fillRect(left, top + 3, width, 15);
    ctx.fillStyle = color;
    ctx.fillRect(left, top + 3, xOf(r.rate) - left, 15);
    ctx.textAlign = "right";
    text(ctx, percent(r.rate), W - PAD, top + 16, 16, i > 0 && color === LOW_COLOR ? LOW_COLOR : INK, 800);
    ctx.textAlign = "left";
  });
  const end = y + rows.length * 28;
  ctx.fillStyle = INK;
  ctx.fillRect(xOf(total) - 0.75, y + 28, 1.5, end - y - 32);
  text(ctx, `${Math.round(floor * 100)}%`, left, end + 8, 11, MUTED, 600);
  ctx.textAlign = "right";
  text(ctx, "100%", left + width, end + 8, 11, MUTED, 600);
  ctx.textAlign = "left";
  return end + 8;
}

/** レーンごとの GOOD 以下の率（縦棒）と、FAST・SLOW の割合（下の帯） */
function drawLanes(ctx: OffscreenCanvasRenderingContext2D, scene: Scene, y: number, bottom: number) {
  text(ctx, scene.labels.summaryLanes, PAD, y, 14, MUTED, 600);
  ctx.textAlign = "right";
  text(ctx, "SLOW", W - PAD, y, 12, TIMING_COLOR.slow, 800);
  text(ctx, "FAST", W - PAD - 42, y, 12, TIMING_COLOR.fast, 800);
  const rates = scene.lanes.map((t) => (t.notes ? (t.gd + t.bd + t.poor) / t.notes : 0));
  const max = Math.max(...rates, 0.01);
  const colW = (W - PAD * 2) / scene.lanes.length;
  const base = bottom - 30;
  const barH = base - y - 26;
  ctx.textAlign = "center";
  scene.lanes.forEach((t, l) => {
    const cx = PAD + l * colW + colW / 2;
    const rate = rates[l]!;
    const h = Math.max((rate / max) * barH, 2);
    ctx.fillStyle = rate > 0 && rate === max ? LOW_COLOR : rate > 0 ? BAR_COLOR : FAINT;
    ctx.fillRect(cx - 16, base - h, 32, h);
    text(ctx, percent(rate), cx, base - h - 5, 12, INK, 700);
    const n = t.fast + t.slow;
    if (n) {
      const fw = (44 * t.fast) / n;
      ctx.fillStyle = TIMING_COLOR.fast;
      ctx.fillRect(cx - 22, base + 6, fw, 6);
      ctx.fillStyle = TIMING_COLOR.slow;
      ctx.fillRect(cx - 22 + fw, base + 6, 44 - fw, 6);
    }
    text(ctx, l === 0 ? scene.labels.scratch : String(l), cx, base + 28, 13, MUTED, 700);
  });
  ctx.textAlign = "left";
}

/** 曲が終わったあと、このプレーの傾向（要素ごとのスコアレートと、レーンごとの取りこぼし・FAST/SLOW）を図で出す */
export function drawSummary(ctx: OffscreenCanvasRenderingContext2D, scene: Scene, t: number) {
  if (t < scene.endMs || scene.notes.length === 0) return;
  const b = scene.bga;
  const k = Math.min(b.w / W, b.h / H);
  ctx.save();
  ctx.globalAlpha = Math.min((t - scene.endMs) / 400, 1);
  ctx.textBaseline = "alphabetic";
  panel(ctx, b.x + 6, b.y + 6, b.w - 12, b.h - 12, 12, "rgba(8,11,18,0.86)");
  ctx.translate(b.x + (b.w - W * k) / 2, b.y + (b.h - H * k) / 2);
  ctx.scale(k, k);
  text(ctx, scene.labels.summaryTitle, PAD, 44, 24, INK, 800);
  const end = drawElements(ctx, scene, 62);
  drawLanes(ctx, scene, end + 30, H - 14);
  ctx.restore();
}

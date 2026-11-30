import type { Scene } from "@/types/videoAnalysis/export";
import { font, INK, MUTED, panel, text } from "./kit";

/** 長い文を、幅に収まるよう折り返す（閉じ括弧だけが次の行に落ちないよう、前の行に付ける） */
function wrap(ctx: OffscreenCanvasRenderingContext2D, s: string, width: number): string[] {
  const lines: string[] = [];
  let cur = "";
  for (const ch of s) {
    if (ctx.measureText(cur + ch).width > width && cur && !"）)、。".includes(ch)) {
      lines.push(cur);
      cur = ch;
    } else cur += ch;
  }
  if (cur) lines.push(cur);
  return lines;
}

/** 曲が終わったあと、このプレーの傾向（ミスの多いレーン・FAST/SLOW の偏り・崩れやすいパターン）を出す */
export function drawSummary(ctx: OffscreenCanvasRenderingContext2D, scene: Scene, t: number) {
  if (t < scene.endMs || scene.summary.length === 0) return;
  const b = scene.bga;
  const x = b.x + 22;
  const w = b.w - 44;
  ctx.save();
  ctx.globalAlpha = Math.min((t - scene.endMs) / 400, 1);
  ctx.textBaseline = "alphabetic";
  panel(ctx, b.x + 6, b.y + 6, b.w - 12, b.h - 12, 12, "rgba(8,11,18,0.78)");
  text(ctx, scene.labels.summaryTitle, x, b.y + 50, 28, INK, 800);
  let y = b.y + 98;
  ctx.font = font(19, 700);
  for (const s of scene.summary) {
    const lines = wrap(ctx, s, w - 20);
    if (y + lines.length * 28 > b.y + b.h - 16) break;
    ctx.fillStyle = MUTED;
    ctx.fillRect(x, y - 13, 4, 4);
    lines.forEach((l, i) => text(ctx, l, x + 16, y + i * 28, 19, INK, 700));
    y += lines.length * 28 + 14;
  }
  ctx.restore();
}

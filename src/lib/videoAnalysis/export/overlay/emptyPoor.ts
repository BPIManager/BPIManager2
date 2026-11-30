import type { Scene } from "@/types/videoAnalysis/export";
import { EMPTY_POOR_COLOR } from "../palette";
import { PROFILES } from "@/lib/videoAnalysis/video/profiles";
import { dot, font, panel, text } from "./kit";

const SHOW_MS = 700;

/** 空 POOR（ノーツの無い所で叩いた POOR）が出た瞬間に、見逃しと区別できる札を出す */
export function drawEmptyPoor(ctx: OffscreenCanvasRenderingContext2D, scene: Scene, t: number) {
  const e = scene.emptyPoorMs.find((ms) => t >= ms && t <= ms + SHOW_MS);
  if (e === undefined) return;
  // レーンの中央、判定ラインより少し上（どのレーンで空打ちしたかは判定表からは分からない）
  const p = PROFILES[scene.profile];
  // 判定ラインは LIFT で動くので、既定の判定ラインからの高さを保って置く
  const AT = { x: p.overlay.emptyPoor.x, y: p.overlay.emptyPoor.y - p.judgeLineY + scene.judgeLineY };
  const label = scene.labels.emptyPoorLong;
  ctx.save();
  ctx.globalAlpha = Math.min(1, (1 - (t - e) / SHOW_MS) * 2);
  ctx.textBaseline = "middle";
  ctx.font = font(21, 800);
  const w = ctx.measureText(label).width + 46;
  panel(ctx, AT.x - w / 2, AT.y - 18, w, 36, 18, "rgba(8,11,18,0.75)");
  dot(ctx, AT.x - w / 2 + 18, AT.y, 6, EMPTY_POOR_COLOR);
  text(ctx, label, AT.x - w / 2 + 31, AT.y + 1, 21, "#ffffff", 800);
  ctx.restore();
}

import type { SceneNote } from "@/types/videoAnalysis/export";
import { JUDGE_COLOR } from "../palette";
import { FAINT, MUTED, text } from "./kit";

/** 打点を出す数（古いものほど薄く） */
const HISTORY = 50;
/** 端までの ms（GOOD の窓くらい） */
const RANGE_MS = 120;
/** 目安の帯（PGREAT・GREAT の窓のおおよそ） */
const PG_MS = 17;
const GR_MS = 33;

/**
 * 早い・遅いの履歴。真ん中が 0 ms、左が FAST、右が SLOW で、直近のノーツを判定の色の縦線で打つ。
 * ずれは判定表が増えたフレームからの推定なので、1 フレーム（約 17ms）刻みになる
 */
export function drawHitErrors(ctx: OffscreenCanvasRenderingContext2D, judged: SceneNote[], x: number, y: number, w: number) {
  const mid = x + w / 2;
  const half = w / 2 - 50;
  const xOf = (ms: number) => mid + (Math.max(-RANGE_MS, Math.min(RANGE_MS, ms)) / RANGE_MS) * half;
  const top = y + 4;
  const h = 24;
  // 目安の帯と、0 の線
  ctx.fillStyle = "rgba(255,255,255,0.05)";
  ctx.fillRect(xOf(-GR_MS), top, xOf(GR_MS) - xOf(-GR_MS), h);
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  ctx.fillRect(xOf(-PG_MS), top, xOf(PG_MS) - xOf(-PG_MS), h);
  ctx.fillStyle = FAINT;
  ctx.fillRect(xOf(-RANGE_MS), top + h / 2, xOf(RANGE_MS) - xOf(-RANGE_MS), 1);
  ctx.fillStyle = "rgba(255,255,255,0.7)";
  ctx.fillRect(mid - 0.75, top - 3, 1.5, h + 6);
  text(ctx, "FAST", x, top + 17, 14, MUTED, 800);
  ctx.textAlign = "right";
  text(ctx, "SLOW", x + w, top + 17, 14, MUTED, 800);
  ctx.textAlign = "left";

  const hits = judged.filter((n) => n.judge !== "poor").slice(-HISTORY);
  hits.forEach((n, i) => {
    const age = (hits.length - 1 - i) / HISTORY;
    ctx.globalAlpha = Math.max(1 - age, 0.08);
    ctx.fillStyle = n.judge === "pg" ? "#e6e9ef" : JUDGE_COLOR[n.judge];
    ctx.fillRect(xOf(n.deltaMs) - 1.5, top + 1, 3, h - 2);
  });
  // 直近の平均（小さな三角）
  if (hits.length >= 5) {
    const recent = hits.slice(-20);
    const avg = recent.reduce((s, n) => s + n.deltaMs, 0) / recent.length;
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(xOf(avg), top - 1);
    ctx.lineTo(xOf(avg) - 7, top - 11);
    ctx.lineTo(xOf(avg) + 7, top - 11);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

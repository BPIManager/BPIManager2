import type { Scene, SceneNote } from "@/types/videoAnalysis/export";
import { percent, sceneRate } from "./elementRate";
import { dot, font, INK, MUTED, panel, text } from "./kit";

/** 外側の円で数える直近のノーツ数 */
const RECENT_NOTES = 50;
/** パネルに並べる要素の数（全体を除く） */
const LIVE_ELEMENTS = 4;
const RECENT_COLOR = "#3fd5ff";
const WHOLE_COLOR = "#ff6b73";
export const ELEMENT_RINGS_H = 126;
/** 要素のノーツが判定ラインに届いてから、光らせておく時間。30fps でも数コマ残る長さ */
const FLASH_MS = 100;

function ring(ctx: OffscreenCanvasRenderingContext2D, cx: number, cy: number, r: number, rate: number | null, color: string) {
  ctx.lineWidth = 6;
  ctx.strokeStyle = "rgba(255,255,255,0.10)";
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  if (!rate) return;
  ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * rate);
  ctx.stroke();
}

/** 全体と主な要素の EX スコア率を二重の円で出す。外側は直近のノーツ、内側は曲の頭からその時点まで */
export function drawElementRings(ctx: OffscreenCanvasRenderingContext2D, scene: Scene, judged: SceneNote[], t: number, x: number, y: number, w: number) {
  const hit = scene.notes.filter((n) => n.hitMs <= t && t - n.hitMs < FLASH_MS);
  const items = [{ label: scene.labels.total, notes: judged, lit: false }, ...scene.elements.slice(0, LIVE_ELEMENTS).map((e) => ({ label: e.label, notes: judged.filter((n) => e.notes.has(n.index)), lit: hit.some((n) => e.notes.has(n.index)) }))];
  const colW = w / (LIVE_ELEMENTS + 1);
  ctx.save();
  ctx.textAlign = "center";
  items.forEach(({ label, notes, lit }, i) => {
    const cx = x + i * colW + colW / 2;
    const cy = y + 66;
    const recent = sceneRate(notes.slice(-RECENT_NOTES));
    const whole = sceneRate(notes);
    // 全体は常に流れているので、光らせない
    if (lit) panel(ctx, x + i * colW + 1, y - 3, colW - 2, 117, 8, "rgba(255,214,10,0.16)");
    ctx.font = font(14, 700);
    ctx.fillStyle = INK;
    ctx.fillText(label, cx, y + 14, colW - 6);
    ring(ctx, cx, cy, 43, recent, RECENT_COLOR);
    ring(ctx, cx, cy, 35, whole, WHOLE_COLOR);
    text(ctx, percent(recent), cx, cy - 1, 14, RECENT_COLOR, 800);
    text(ctx, percent(whole), cx, cy + 16, 14, WHOLE_COLOR, 800);
  });
  ctx.restore();

  // 色の凡例
  const ly = y + ELEMENT_RINGS_H - 4;
  dot(ctx, x + 5, ly - 4, 4, RECENT_COLOR);
  const end = text(ctx, scene.labels.ringRecent, x + 14, ly, 12, MUTED, 600);
  dot(ctx, end + 16, ly - 4, 4, WHOLE_COLOR);
  text(ctx, scene.labels.ringWhole, end + 25, ly, 12, MUTED, 600);
}

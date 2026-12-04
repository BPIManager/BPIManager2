import type { Rect } from "@/types/videoAnalysis/video";

/** 枠のどこを掴んだか。辺・角なら拡大縮小、中なら移動 */
export type Grip = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw" | "move";

type Point = { x: number; y: number };

/**
 * 点 p が枠のどこにあるか。辺から tol 以内なら辺・角、中なら move、外なら null
 * @param tol 辺を掴んだとみなす距離（基準の座標）
 */
export function gripAt(r: Rect, p: Point, tol: number): Grip | null {
  if (p.x < r.x - tol || p.x > r.x + r.w + tol || p.y < r.y - tol || p.y > r.y + r.h + tol) return null;
  const v = Math.abs(p.y - r.y) <= tol ? "n" : Math.abs(p.y - (r.y + r.h)) <= tol ? "s" : "";
  const h = Math.abs(p.x - r.x) <= tol ? "w" : Math.abs(p.x - (r.x + r.w)) <= tol ? "e" : "";
  return ((v + h) as Grip) || "move";
}

/** 掴んだ所に合わせたカーソル */
export const gripCursor = (g: Grip | null): string =>
  g === null ? "default" : g === "move" ? "move" : g === "n" || g === "s" ? "ns-resize" : g === "e" || g === "w" ? "ew-resize" : g === "ne" || g === "sw" ? "nesw-resize" : "nwse-resize";

/**
 * 辺・角を p まで引いたときの枠。縦横比は保ち、掴んだ所の反対側（辺なら反対の辺の端）を動かさない。
 * 幅は minW〜maxW に収め、bounds からはみ出さない大きさまでにする
 */
export function resizeTo(base: Rect, grip: Exclude<Grip, "move">, p: Point, minW: number, maxW: number, bounds: Rect): Rect {
  const aspect = base.h / base.w;
  const west = grip.includes("w");
  const north = grip.includes("n");
  // 動かさない角
  const ax = west ? base.x + base.w : base.x;
  const ay = north ? base.y + base.h : base.y;
  const fromX = west ? ax - p.x : p.x - ax;
  const fromY = (north ? ay - p.y : p.y - ay) / aspect;
  const want = grip === "n" || grip === "s" ? fromY : grip === "e" || grip === "w" ? fromX : Math.max(fromX, fromY);
  // 動かさない角から、画面の端までに収まる幅
  const roomX = west ? ax - bounds.x : bounds.x + bounds.w - ax;
  const roomY = (north ? ay - bounds.y : bounds.y + bounds.h - ay) / aspect;
  const w = Math.max(Math.min(want, maxW, roomX, roomY), Math.min(minW, roomX, roomY));
  const h = w * aspect;
  return { x: west ? ax - w : ax, y: north ? ay - h : ay, w, h };
}

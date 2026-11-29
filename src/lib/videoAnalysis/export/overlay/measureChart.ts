import type { Scene, SceneNote } from "@/types/videoAnalysis/export";
import { JUDGE_COLOR } from "../palette";
import { FAINT, MUTED, num, text } from "./kit";

/** 下から積む順（失点の大きいものを下に） */
const ORDER = ["poor", "bd", "gd", "gr"] as const;

/**
 * 小節ごとのノーツ数の棒グラフ（ゲームの MUSIC DATA と同じ見方）。棒の下から、その小節で失点したノーツを判定の色で積む。
 * 再生位置より先の小節は薄く、再生位置に白い線を引く
 */
export function drawMeasureChart(ctx: OffscreenCanvasRenderingContext2D, scene: Scene, judged: SceneNote[], t: number, x: number, y: number, w: number, avail: number) {
  const ms = scene.measures;
  if (!ms.length || avail < 50) return;
  text(ctx, scene.labels.measureChart, x, y, 14, MUTED, 600);
  num(ctx, `${scene.notes.length} NOTES`, x + w, y, 14, MUTED, 700);
  const top = y + 10;
  const h = Math.min(avail - 32, 90);
  const base = top + h;
  const maxNotes = Math.max(...ms.map((m) => m.notes), 1);
  const unit = h / maxNotes;
  const bw = w / ms.length;

  // その時点までに判定された失点を、小節ごとに数える
  const lostBy = new Map<number, Record<(typeof ORDER)[number], number>>();
  for (const n of judged) {
    if (n.judge === "pg") continue;
    const r = lostBy.get(n.measure) ?? { poor: 0, bd: 0, gd: 0, gr: 0 };
    r[n.judge]++;
    lostBy.set(n.measure, r);
  }

  ms.forEach((m, i) => {
    const bx = x + i * bw;
    const played = m.startMs <= t;
    ctx.fillStyle = played ? "rgba(226,232,240,0.42)" : "rgba(226,232,240,0.16)";
    ctx.fillRect(bx + 0.5, base - m.notes * unit, Math.max(bw - 1, 1), m.notes * unit);
    const r = lostBy.get(m.n);
    if (!r) return;
    let yy = base;
    for (const k of ORDER) {
      if (!r[k]) continue;
      // 1 ノーツの高さが細すぎると見えないので、最低 2px にする
      const hh = Math.max(r[k] * unit, 2);
      ctx.fillStyle = JUDGE_COLOR[k];
      ctx.fillRect(bx + 0.5, yy - hh, Math.max(bw - 1, 1), hh);
      yy -= hh;
    }
  });

  ctx.fillStyle = FAINT;
  ctx.fillRect(x, base, w, 1);
  for (const [i, m] of ms.entries()) {
    if (m.n !== 1 && m.n % 8 !== 0) continue;
    ctx.textAlign = "center";
    text(ctx, String(m.n), x + i * bw + bw / 2, base + 16, 12, MUTED, 600);
    ctx.textAlign = "left";
  }
  const start = ms[0]!.startMs;
  const end = ms[ms.length - 1]!.endMs;
  if (t >= start && t <= end) {
    const px = x + ((t - start) / (end - start)) * w;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(px - 1, top - 2, 2, h + 4);
  }
}

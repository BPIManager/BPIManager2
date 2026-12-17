import type { JudgeCounts } from "@/types/videoAnalysis/judge";
import type { Scene, SceneNote } from "@/types/videoAnalysis/export";
import type { Rect } from "@/types/videoAnalysis/video";
import { EMPTY_POOR_COLOR, JUDGE_COLOR, JUDGE_LABEL, TIMING_COLOR } from "../palette";
import { dot, FAINT, fmt, INK, laneLabel, MUTED, msLabel, num, panel, text } from "./kit";
import { drawHitErrors, drawLaneHitErrors, LANE_HIT_ERRORS_H } from "./hitErrors";
import { drawMeasureChart } from "./measureChart";
import { lost } from "./elementRate";
import { drawElementRings, ELEMENT_RINGS_H } from "./elementRings";

/** パネルの設計上の幅。実際の BGA の幅に合わせて全体を拡大縮小する */
export const DESIGN_W = 560;
const DESIGN_H = 556;
const PAD = 22;
/** 直近の失点として出す数 */
const RECENT = 3;
/**
 * 自動で置くときの統計のパネルの枠（基準の座標）。曲の動画の左上に、その大きさに合わせて置く。
 * BGA が大きい配置（2P の標準など）では大きくなりすぎないよう、拡大は 1.4 倍まで
 */
export function autoStatsRect(bga: Rect): Rect {
  const k = Math.min(bga.w / DESIGN_W, bga.h / DESIGN_H, 1.4);
  return { x: bga.x, y: bga.y, w: DESIGN_W * k, h: Math.min(bga.h, DESIGN_H * k * 1.15) };
}

/** 映像の時刻 t の判定表の値（画面の判定表の読み取りそのもの） */
function countsAt(scene: Scene, t: number): JudgeCounts | null {
  const cs = scene.counts;
  let lo = 0;
  let hi = cs.length - 1;
  let found = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (cs[mid]!.ms <= t) {
      found = mid;
      lo = mid + 1;
    } else hi = mid - 1;
  }
  return found >= 0 ? cs[found]!.c : null;
}

/**
 * 薄いパネルで「いまの状況」を出す（置く枠は scene.statsRect）。上から
 * EX と判定の数 / FAST・SLOW の割合 / 全体と主な要素のスコアレート（二重の円） / 早い・遅いの履歴 / レーン別の失点と直近の失点 / 小節ごとのノーツ数と失点。
 * 幅 DESIGN_W で組み、枠の幅に合わせて拡大縮小する
 */
export function drawStats(ctx: OffscreenCanvasRenderingContext2D, scene: Scene, t: number) {
  if (t >= scene.endMs || scene.notes.length === 0 || t < scene.notes[0]!.hitMs - 2000) return;
  const c = countsAt(scene, t) ?? { pg: 0, gr: 0, gd: 0, bd: 0, pr: 0, cb: 0, fast: 0, slow: 0 };
  const judged = scene.notes.filter((n) => n.judgedMs <= t);
  const b = scene.statsRect;
  const k = b.w / DESIGN_W;
  const H = b.h / k;
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.scale(k, k);
  ctx.textBaseline = "alphabetic";
  panel(ctx, 6, 6, DESIGN_W - 12, H - 12, 14);
  const x = PAD;
  const w = DESIGN_W - PAD * 2;

  // EX と判定の数（画面の判定表と同じ値）
  let y = PAD + 38;
  const exEnd = text(ctx, String(c.pg * 2 + c.gr), x, y, 42, INK, 800);
  text(ctx, "EX", exEnd + 8, y, 17, MUTED, 700);
  num(ctx, `${c.pg + c.gr + c.gd + c.cb} / ${scene.notes.length}`, x + w, y - 4, 17, MUTED, 600);
  y += 34;
  const missed = Math.max(c.cb - c.bd, 0);
  const items: [string, number, string][] = [
    ["GREAT", c.gr, JUDGE_COLOR.gr],
    ["GOOD", c.gd, JUDGE_COLOR.gd],
    ["BAD", c.bd, JUDGE_COLOR.bd],
    ["POOR", missed, JUDGE_COLOR.poor],
    [scene.labels.emptyPoorShort, Math.max(c.pr - missed, 0), EMPTY_POOR_COLOR],
  ];
  const colW = w / items.length;
  items.forEach(([label, v, col], i) => {
    const cx = x + i * colW;
    dot(ctx, cx + 5, y - 5, 4.5, col);
    text(ctx, label, cx + 15, y, 15, MUTED, 600);
    text(ctx, String(v), cx + 15, y + 27, 24, INK, 800);
  });
  y += 48;

  // FAST・SLOW の割合
  const fs = c.fast + c.slow;
  ctx.fillStyle = FAINT;
  ctx.beginPath();
  ctx.roundRect(x, y, w, 7, 3.5);
  ctx.fill();
  if (fs > 0) {
    const fw = (w * c.fast) / fs;
    ctx.fillStyle = TIMING_COLOR.fast;
    ctx.fillRect(x, y, fw, 7);
    ctx.fillStyle = TIMING_COLOR.slow;
    ctx.fillRect(x + fw, y, w - fw, 7);
  }
  text(ctx, `FAST ${c.fast}`, x, y + 26, 16, TIMING_COLOR.fast, 800);
  num(ctx, `SLOW ${c.slow}`, x + w, y + 26, 16, TIMING_COLOR.slow, 800);
  y += 38;

  drawElementRings(ctx, scene, judged, t, x, y, w);
  y += ELEMENT_RINGS_H + 14;

  // 早い・遅いの履歴（osu!mania の判定バーのように、直近のノーツを打点で）。
  // レーン別も出すときは、全レーンの帯の下に、皿と鍵盤 1〜7 の細い帯を 8 段（横軸は同じ）。
  // そのときは、レーン別の失点・直近の失点は出さず、空いた所を小節ごとのグラフに回す
  drawHitErrors(ctx, judged, x, y, w);
  ctx.textAlign = "center";
  text(ctx, scene.labels.estimateNote, x + w / 2, y + 44, 12, MUTED, 600);
  ctx.textAlign = "left";
  y += 14;
  if (scene.layers.laneHitErrors) {
    drawLaneHitErrors(ctx, judged, x, y + 32, w, scene.labels);
    y += 32 + LANE_HIT_ERRORS_H + 18;
  } else y = drawLost(ctx, scene, judged, x, y + 50, w);

  drawMeasureChart(ctx, scene, judged, t, x, y, w, H - PAD - y);
  ctx.restore();
}

/** レーン別の失点と、直近の失点。描き終えた下の y を返す */
function drawLost(ctx: OffscreenCanvasRenderingContext2D, scene: Scene, judged: SceneNote[], x: number, y: number, w: number): number {
  const half = w * 0.34;
  text(ctx, scene.labels.lanesLost, x, y, 14, MUTED, 600);
  text(ctx, scene.labels.recentLost, x + half + 22, y, 14, MUTED, 600);
  const lanes = Array<number>(8).fill(0);
  for (const n of judged) lanes[n.lane]! += lost(n);
  const gTop = y + 10;
  const gH = 46;
  const max = Math.max(4, ...lanes);
  const lw = half / 8;
  lanes.forEach((v, l) => {
    const h = Math.max((v / max) * gH, 2);
    ctx.fillStyle = v ? "rgba(242,244,248,0.85)" : FAINT;
    ctx.fillRect(x + l * lw + lw * 0.22, gTop + gH - h, lw * 0.56, h);
    ctx.textAlign = "center";
    text(ctx, l === 0 ? scene.labels.scratch : String(l), x + l * lw + lw / 2, gTop + gH + 16, 12, MUTED, 600);
    ctx.textAlign = "left";
  });
  let ry = gTop + 14;
  for (const n of judged.filter((n) => n.judge !== "pg").slice(-RECENT).reverse()) {
    const rx = x + half + 22;
    dot(ctx, rx + 5, ry - 5, 4.5, JUDGE_COLOR[n.judge]);
    let end = text(ctx, `-${lost(n)}`, rx + 16, ry, 16, INK, 800);
    end = text(ctx, `${fmt(scene.labels.measure, { n: n.measure })} ${laneLabel(n.lane, scene.labels)} ${JUDGE_LABEL[n.judge]}`, end + 8, ry, 16, INK, 700);
    const ms = msLabel(n, scene.labels.delta);
    if (ms) text(ctx, ms, end + 8, ry, 14, MUTED, 600);
    ry += 24;
  }
  return gTop + gH + 38;
}

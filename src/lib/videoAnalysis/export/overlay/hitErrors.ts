import type { SceneNote } from "@/types/videoAnalysis/export";
import { JUDGE_COLOR } from "../palette";
import { FAINT, MUTED, text } from "./kit";

/** 打点を出す数（古いものほど薄く） */
const HISTORY = 50;
/** レーンごとに出す数（1 レーンに来るノーツは全体より少ないので、短めにする） */
const LANE_HISTORY = 16;
/** 端までの ms。PGREAT・GREAT（±2 フレーム）が帯の真ん中を広く使うように、GOOD の窓より狭くして、それより外は端に寄せる */
const RANGE_MS = 60;
/** 目安の帯（PGREAT は ±1 フレーム、GREAT は ±2 フレーム） */
const PG_MS = 1000 / 60;
const GR_MS = 2000 / 60;
/** レーンの行の高さと間隔 */
const ROW_H = 5.5;
const ROW_GAP = 2;
/** レーンの行の左に置く名前の幅 */
const LABEL_W = 16;
/** 平均を出すのに要る数。レーンごとは少ないとぶれやすいので多めに */
const AVG_MIN = 5;
const LANE_AVG_MIN = 8;

/** レーン別の履歴を出したときの高さ */
export const LANE_HIT_ERRORS_H = 8 * (ROW_H + ROW_GAP) + 4;

type Axis = { mid: number; xOf: (ms: number) => number };

function axis(x: number, w: number, margin: number): Axis {
  const mid = x + w / 2;
  const half = w / 2 - margin;
  return { mid, xOf: (ms) => mid + (Math.max(-RANGE_MS, Math.min(RANGE_MS, ms)) / RANGE_MS) * half };
}

/** 目安の帯・中心線・打点（古いものほど薄く）を 1 本の帯に描く。stacked なら、打点の分布を柱で描く */
function drawTrack(ctx: OffscreenCanvasRenderingContext2D, hits: SceneNote[], history: number, a: Axis, top: number, h: number, tick: number, center = "rgba(255,255,255,0.7)", stacked = false) {
  const { xOf, mid } = a;
  ctx.fillStyle = "rgba(255,255,255,0.05)";
  ctx.fillRect(xOf(-GR_MS), top, xOf(GR_MS) - xOf(-GR_MS), h);
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  ctx.fillRect(xOf(-PG_MS), top, xOf(PG_MS) - xOf(-PG_MS), h);
  ctx.fillStyle = FAINT;
  ctx.fillRect(xOf(-RANGE_MS), top + h / 2, xOf(RANGE_MS) - xOf(-RANGE_MS), 1);
  ctx.fillStyle = center;
  ctx.fillRect(mid - 0.75, top - tick, 1.5, h + tick * 2);
  if (stacked) {
    drawStacked(ctx, hits, history, a, top, h);
    return;
  }
  hits.forEach((n, i) => {
    const age = (hits.length - 1 - i) / history;
    ctx.globalAlpha = Math.max(1 - age, 0.08);
    ctx.fillStyle = n.judge === "pg" ? "#e6e9ef" : JUDGE_COLOR[n.judge];
    ctx.fillRect(xOf(n.deltaMs) - 1.5, top + 1, 3, h - 2);
  });
  ctx.globalAlpha = 1;
}

/** 柱の幅（px） */
const STACK_BIN = 6;
/** 柱の高さの下限（1 打でも見えるように） */
const STACK_MIN_H = 4;

/**
 * 直近の打点の分布を柱で描く。ずれの推定は映像の 1 フレームの刻みでしか分からず、同じ値に何十個も重なって
 * 縦線では数本にしか見えないので、同じ所に来た数を柱の高さにする（新しい打点ほど重く数える）。
 * 柱は判定の色で塗り分け、いちばん新しい 1 打だけは帯いっぱいの線で示す
 */
function drawStacked(ctx: OffscreenCanvasRenderingContext2D, hits: SceneNote[], history: number, a: Axis, top: number, h: number) {
  const bins = new Map<number, Map<string, number>>();
  hits.forEach((n, i) => {
    const w = Math.max(1 - (hits.length - 1 - i) / history, 0.1);
    const bin = Math.round(a.xOf(n.deltaMs) / STACK_BIN);
    const colors = bins.get(bin) ?? new Map<string, number>();
    const color = n.judge === "pg" ? "#e6e9ef" : JUDGE_COLOR[n.judge];
    colors.set(color, (colors.get(color) ?? 0) + w);
    bins.set(bin, colors);
  });
  const total = (c: Map<string, number>) => [...c.values()].reduce((s, v) => s + v, 0);
  const max = Math.max(1, ...[...bins.values()].map(total));
  const inner = h - 2;
  for (const [bin, colors] of bins) {
    const height = Math.max(STACK_MIN_H, (total(colors) / max) * inner);
    let y = top + 1 + inner;
    const scale = height / total(colors);
    for (const [color, v] of colors) {
      ctx.fillStyle = color;
      ctx.fillRect(bin * STACK_BIN - STACK_BIN / 2 + 0.5, y - v * scale, STACK_BIN - 1, v * scale);
      y -= v * scale;
    }
  }
  const last = hits[hits.length - 1];
  if (last) {
    ctx.fillStyle = last.judge === "pg" ? "#ffffff" : JUDGE_COLOR[last.judge];
    ctx.fillRect(a.xOf(last.deltaMs) - 1, top - 2, 2, h + 4);
  }
}

const average = (hits: SceneNote[]) => hits.reduce((s, n) => s + n.deltaMs, 0) / hits.length;

/** 見逃し POOR はずれがないので除き、直近 history 件にする */
const recentHits = (judged: SceneNote[], history: number) => judged.filter((n) => n.judge !== "poor").slice(-history);

/**
 * 早い・遅いの履歴。真ん中が 0 ms、左が FAST、右が SLOW で、直近のノーツを判定の色の縦線で打つ。
 * ずれは、判定表が増えたフレームの幅（約 17ms）と判定の FAST/SLOW の範囲が重なる所からの推定（src/lib/videoAnalysis/analysis/timing.ts）
 */
export function drawHitErrors(ctx: OffscreenCanvasRenderingContext2D, judged: SceneNote[], x: number, y: number, w: number) {
  const a = axis(x, w, 50);
  const top = y + 4;
  const h = 24;
  const hits = recentHits(judged, HISTORY);
  drawTrack(ctx, hits, HISTORY, a, top, h, 3, undefined, true);
  text(ctx, "FAST", x, top + 17, 14, MUTED, 800);
  ctx.textAlign = "right";
  text(ctx, "SLOW", x + w, top + 17, 14, MUTED, 800);
  ctx.textAlign = "left";
  // 直近の平均（小さな三角）
  if (hits.length >= AVG_MIN) {
    const avg = a.xOf(average(hits.slice(-20)));
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(avg, top - 1);
    ctx.lineTo(avg - 7, top - 11);
    ctx.lineTo(avg + 7, top - 11);
    ctx.closePath();
    ctx.fill();
  }
}

/**
 * 早い・遅いの履歴を、皿と鍵盤 1〜7 のレーンごとに 1 段ずつ。横軸は drawHitErrors と同じ（左が FAST、右が SLOW）。
 * レーンは押した場所（画面のレーン）で分け、どのレーンか分からないノーツは入れない。
 * 直近の平均は、白い短い縦線で示す
 */
export function drawLaneHitErrors(ctx: OffscreenCanvasRenderingContext2D, judged: SceneNote[], x: number, y: number, w: number, labels: { scratch: string }) {
  const a = axis(x + LABEL_W, w - LABEL_W, 6);
  const byLane = Array.from({ length: 8 }, () => [] as SceneNote[]);
  for (const n of judged) if (n.laneKnown && n.judge !== "poor") byLane[n.lane]?.push(n);
  byLane.forEach((notes, lane) => {
    const top = y + 2 + lane * (ROW_H + ROW_GAP);
    ctx.textAlign = "center";
    text(ctx, lane === 0 ? labels.scratch : String(lane), x + LABEL_W / 2 - 2, top + ROW_H, 8, MUTED, 700);
    ctx.textAlign = "left";
    const hits = notes.slice(-LANE_HISTORY);
    // 中心（0 ms）の線は薄くして、平均の白い線と見分けられるようにする
    drawTrack(ctx, hits, LANE_HISTORY, a, top, ROW_H, 1, "rgba(255,255,255,0.3)");
    if (hits.length >= LANE_AVG_MIN) {
      const avg = a.xOf(average(hits));
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(avg - 1.25, top - 2, 2.5, ROW_H + 4);
    }
  });
}

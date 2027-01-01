import path from "node:path";
import { Resvg } from "@resvg/resvg-js";
import type { Chart } from "@bpim/textage";
import { parsePattern, screenLane } from "@bpim/lane-ticket";
import type { PlaySideKey } from "@/types/songs/playOptions";
import { chordPicker } from "@/utils/songs/chartMarks";
import { chordsByMeasure } from "./notation";

/** 続けて描く小節範囲。label は「判別箇所」「難所」など */
export interface ChartImageRange {
  label: string;
  from: number;
  to: number;
  /** この範囲で目立たせる鍵盤（正規での番号） */
  highlight: readonly number[];
}

export interface ChartImagePattern {
  label: string;
  /** 画面での並び */
  pattern: string;
}

export interface ChartImageOptions {
  side: PlaySideKey;
  /** 左から順に並べる範囲 */
  ranges: readonly ChartImageRange[];
  /** 範囲ごとに横に並べて見比べる配置 */
  patterns: readonly ChartImagePattern[];
}

const KEY_W = 22;
const SCRATCH_W = 32;
const LANES_W = KEY_W * 7 + SCRATCH_W;
const PX_PER_POS = 2.3;
const NOTE_H = 11;
const COLUMN_GAP = 14;
const RANGE_GAP = 40;
const NUMBER_W = 30;
const MARGIN = 20;
const HEADER_H = 70;

const COLORS = { bg: "#0b0d14", lane: "#151926", line: "#2a3044", beat: "#39415c", hand: "#8b93ad", text: "#e6e9f2", white: "#e9edf7", blue: "#5b8cff", scratch: "#ef4d5a", mark: "#ffd23f", hold: "#7fd1ae" };
const FONTS = ["NotoSansJP-Regular.ttf", "NotoSansJP-Bold.ttf"].map((f) => path.join(process.cwd(), "src/assets/fonts", f));

/** 画面の鍵盤（0 = 皿、1〜7）の左端と幅。皿は 1P なら左、2P なら右 */
function laneBox(key: number, side: PlaySideKey): { x: number; w: number } {
  if (key === 0) return { x: side === "1P" ? 0 : KEY_W * 7, w: SCRATCH_W };
  return { x: (side === "1P" ? SCRATCH_W : 0) + (key - 1) * KEY_W, w: KEY_W };
}

const rect = (x: number, y: number, w: number, h: number, fill: string, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const text = (x: number, y: number, size: number, body: string, fill = COLORS.text, anchor = "start") =>
  `<text x="${x}" y="${y}" font-family="Noto Sans JP" font-weight="700" font-size="${size}" fill="${fill}" text-anchor="${anchor}">${body}</text>`;

const escapeXml = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const inRange = (chart: Chart, { from, to }: Pick<ChartImageRange, "from" | "to">) =>
  Object.keys(chart.measureLens).map(Number).filter((m) => m >= from && m <= to).sort((a, b) => a - b);

/**
 * 小節範囲を、下から上へ続く 1 本の譜面として SVG にする。範囲ごとに配置を横に並べるので、同じ高さが同じ音になる。
 * ノーツの数字は正規での番号
 */
export function chartSvg(chart: Chart, { side, ranges, patterns }: ChartImageOptions): string {
  const all = chordsByMeasure(chart);
  const handX = side === "1P" ? SCRATCH_W + KEY_W * 3 : KEY_W * 4;
  const rangeW = NUMBER_W + patterns.length * (LANES_W + COLUMN_GAP) - COLUMN_GAP;
  const bodyH = Math.max(0, ...ranges.map((r) => inRange(chart, r).reduce((h, m) => h + chart.measureLens[m]! * PX_PER_POS, 0))) + NOTE_H;
  const bottom = MARGIN + HEADER_H + bodyH;

  const drawn = ranges.map((range, r) => {
    const x0 = MARGIN + r * (rangeW + RANGE_GAP);
    const measures = inRange(chart, range);
    const starts = new Map<number, number>();
    const length = measures.reduce((at, m) => (starts.set(m, at), at + chart.measureLens[m]!), 0);
    const top = bottom - length * PX_PER_POS - NOTE_H;
    const isMarked = chordPicker(measures.flatMap((m) => all.get(m) ?? []), range.highlight);
    /** 範囲の頭からの位置 → ノーツの上端 */
    const yOf = (pos: number) => bottom - NOTE_H - pos * PX_PER_POS;

    const columns = patterns.map(({ label, pattern }, i) => {
      const layout = parsePattern(pattern);
      const x1 = x0 + NUMBER_W + i * (LANES_W + COLUMN_GAP);
      const boxOf = (lane: number) => {
        const key = lane === 0 ? 0 : screenLane(layout, lane);
        return { key, ...laneBox(key, side) };
      };
      const lanes = [0, 1, 2, 3, 4, 5, 6, 7].map((key) => {
        const { x, w } = laneBox(key, side);
        return rect(x1 + x, top, w, bottom - top, COLORS.lane, `stroke="${COLORS.line}"`);
      });
      const lines = measures.flatMap((m) =>
        Array.from({ length: Math.ceil(chart.measureLens[m]! / 32) }, (_, b) =>
          rect(x1, yOf(starts.get(m)! + b * 32) + NOTE_H, LANES_W, b === 0 ? 2 : 1, b === 0 ? COLORS.hand : COLORS.beat),
        ),
      );
      // CN・BSS の押さえている区間。範囲からはみ出す分は切る
      const holds = chart.holds.flatMap((h) => {
        if (measures.length === 0 || h.start.measure > measures.at(-1)! || h.end.measure < measures[0]!) return [];
        const start = h.start.measure < measures[0]! ? 0 : (starts.get(h.start.measure) ?? 0) + h.start.pos;
        const end = h.end.measure > measures.at(-1)! ? length : (starts.get(h.end.measure) ?? 0) + h.end.pos;
        const { x, w } = boxOf(h.lane);
        return [rect(x1 + x + 4, yOf(end) + NOTE_H, w - 8, (end - start) * PX_PER_POS, h.lane === 0 ? COLORS.scratch : COLORS.hold, `class="hold" opacity="0.55"`)];
      });
      const notes = measures.flatMap((m) =>
        (all.get(m) ?? []).flatMap((chord) =>
          chord.lanes.map((lane) => {
            const { key, x, w } = boxOf(lane);
            const fill = isMarked(chord, lane) ? COLORS.mark : key === 0 ? COLORS.scratch : key % 2 === 1 ? COLORS.white : COLORS.blue;
            const y = yOf(starts.get(m)! + chord.pos);
            const number = lane === 0 ? "" : text(x1 + x + w / 2, y + NOTE_H - 1.5, 10, String(lane), COLORS.bg, "middle");
            return rect(x1 + x + 1, y, w - 2, NOTE_H, fill, `rx="2"`) + number;
          }),
        ),
      );
      const title = text(x1, MARGIN + 42, 14, escapeXml(label)) + text(x1, MARGIN + 60, 12, pattern, COLORS.hand);
      return [title, ...lanes, ...lines, rect(x1 + handX - 1, top, 2, bottom - top, COLORS.hand), ...holds, ...notes].join("");
    });
    const numbers = measures.map((m) => text(x0 + NUMBER_W - 6, yOf(starts.get(m)!) + NOTE_H, 13, String(m), COLORS.hand, "end"));
    return [text(x0, MARGIN + 16, 17, `${escapeXml(range.label)}（${range.from === range.to ? range.from : `${range.from}〜${range.to}`}小節目）`, COLORS.mark), ...numbers, ...columns].join("");
  });
  const width = MARGIN * 2 + ranges.length * (rangeW + RANGE_GAP) - RANGE_GAP;
  const height = bottom + MARGIN;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${rect(0, 0, width, height, COLORS.bg)}${drawn.join("")}</svg>`;
}

export function renderChartPng(chart: Chart, options: ChartImageOptions): Buffer {
  const resvg = new Resvg(chartSvg(chart, options), { fitTo: { mode: "zoom", value: 1.6 }, font: { fontFiles: FONTS, loadSystemFonts: false, defaultFontFamily: "Noto Sans JP" } });
  return resvg.render().asPng();
}

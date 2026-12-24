import type { ShareCardInput, ShareCardShape } from "@/types/share/card";
import {
  PAD,
  drawHeader,
  drawText,
  growthOf,
  lampPaint,
  signed,
  type Palette,
} from "./_shared";

const LAYOUT = {
  wide: {
    header: { y: 84, size: 34 },
    total: { label: 166, y: 304, size: 158 },
    growth: 366,
    updated: 418,
    scale: 1,
    bars: { top: 452, bottom: 675 },
    list: { count: 4, x: 600, y: 178, step: 68, title: 218, size: 30 },
    cols: { ex: 222, bpi: 106 },
  },
  tall: {
    header: { y: 104, size: 42 },
    total: { label: 206, y: 416, size: 248 },
    growth: 502,
    updated: 576,
    scale: 1.32,
    bars: { top: 640, bottom: 930 },
    list: { count: 5, x: PAD, y: 1000, step: 72, title: 450, size: 36 },
    cols: { ex: 270, bpi: 130 },
  },
} as const;

/** 棒 1 本を 1 曲として、その期間の更新をまとめたカード。棒の明るい部分が前の記録からの伸び */
export function drawDayCard(
  ctx: CanvasRenderingContext2D,
  input: ShareCardInput,
  shape: ShareCardShape,
  c: Palette,
): void {
  const { width } = ctx.canvas;
  const l = LAYOUT[shape];
  const { labels, songs } = input;
  const text = (
    value: string,
    x: number,
    y: number,
    size: number,
    color: string,
  ) => drawText(ctx, value, x, y, { color, size: size * l.scale });

  drawHeader(ctx, c, input, width - PAD, l.header.y, l.header.size);
  text(labels.totalBpi, PAD, l.total.label, 30, c.muted);
  drawText(ctx, input.totalBpi.toFixed(2), PAD - 6, l.total.y, {
    color: c.text,
    size: l.total.size,
    maxWidth: (shape === "wide" ? l.list.x : width - PAD) - PAD - 24,
    minSize: 60,
  });
  if (input.bpiDiff !== null) {
    const w = text(
      signed(input.bpiDiff, 2),
      PAD,
      l.growth,
      46,
      input.bpiDiff > 0 ? c.success : c.muted,
    );
    text(labels.growth, PAD + w + 16, l.growth, 30, c.muted);
  }
  text(labels.updated, PAD, l.updated, 30, c.text);

  drawBars(ctx, input, l.bars.top, l.bars.bottom, c);

  const right = width - PAD;
  [...songs]
    .sort((a, b) => growthOf(b) - growthOf(a) || b.bpi - a.bpi)
    .slice(0, l.list.count)
    .forEach((song, i) => {
      const y = l.list.y + i * l.list.step;
      const size = l.list.size;
      ctx.fillStyle = lampPaint(song.clearState, c).fill;
      ctx.fillRect(l.list.x, y - size - 2, 8, size + 12);
      drawText(ctx, song.title, l.list.x + 24, y, {
        color: c.text,
        size,
        maxWidth: l.list.title,
      });
      drawText(ctx, String(song.exScore), right - l.cols.ex, y, {
        color: c.muted,
        size: size - 2,
        weight: 600,
        align: "right",
      });
      drawText(ctx, song.bpi.toFixed(2), right - l.cols.bpi, y, {
        color: c.text,
        size: size + 4,
        align: "right",
      });
      const isNew = song.prevBpi === null;
      const diff = growthOf(song);
      drawText(ctx, isNew ? labels.newRecord : signed(diff, 2), right, y, {
        color: isNew || diff > 0 ? c.success : c.muted,
        size,
        align: "right",
        maxWidth: l.cols.bpi - 12,
        minSize: 18,
      });
    });
}

function drawBars(
  ctx: CanvasRenderingContext2D,
  { songs }: ShareCardInput,
  top: number,
  bottom: number,
  c: Palette,
): void {
  const { width } = ctx.canvas;
  ctx.fillStyle = c.surface;
  ctx.fillRect(0, top, width, bottom - top);
  if (songs.length === 0) return;

  const values = songs.flatMap((s) => [s.bpi, s.prevBpi ?? s.bpi]);
  const low = Math.min(...values) - 8;
  const high = Math.max(...values) + 2;
  const yOf = (bpi: number) =>
    bottom - ((bpi - low) / (high - low)) * (bottom - top - 26);
  // 少ない曲数で棒が太くなりすぎないように、12 本分の幅を上限にする
  const step = width / Math.max(songs.length, 12);
  const gap = Math.min(4, step * 0.12);

  songs.forEach((song, i) => {
    const from = yOf(Math.min(song.prevBpi ?? song.bpi - 0.6, song.bpi));
    const to = yOf(song.bpi);
    const x = i * step + gap;
    const w = step - gap * 2;
    ctx.fillStyle = lampPaint(song.clearState, c).fill;
    ctx.globalAlpha = 0.24;
    ctx.fillRect(x, from, w, bottom - from);
    ctx.globalAlpha = 1;
    ctx.fillRect(x, to, w, Math.max(6, from - to));
  });
}

import type {
  ShareCardInput,
  ShareCardShape,
  ShareCardFixedShape,
  ShareCardSong,
} from "@/types/share/card";
import { sortShareCardSongs } from "@/utils/share/shareCardInput";
import {
  PAD,
  diffCells,
  drawBpiGauge,
  drawColumns,
  drawText,
  lampPaint,
  rankCells,
  signed,
  toneOf,
  type Palette,
} from "./_shared";
import { drawRadar } from "./radar";

const LAYOUT = {
  wide: {
    field: { w: 440, h: 675 },
    header: { name: 104, period: 142, size: 34 },
    total: { label: 236, y: 372, size: 158 },
    diff: { x: 0, y: 452, size: 72 },
    gauge: { y: 482, h: 26 },
    rank: { x: 0, y: 566 },
    updated: 622,
    list: { x: 488, y: 40, step: 92, count: 3, size: 30, right: 1152 },
    // 横は幅が無いので、曲の詳細を 2 行に分ける
    meta: { size: 24, rows: 2 },
    listOnly: { step: 100, count: 6 },
    radar: { title: 370, cx: 820, cy: 520, radius: 110, size: 29 },
  },
  tall: {
    field: { w: 1080, h: 520 },
    header: { name: 92, period: 92, size: 42 },
    total: { label: 178, y: 366, size: 240 },
    diff: { x: 640, y: 262, size: 104 },
    gauge: { y: 400, h: 34 },
    rank: { x: 640, y: 352 },
    updated: 484,
    list: { x: PAD, y: 574, step: 90, count: 4, size: 38, right: 1080 - PAD },
    meta: { size: 28, rows: 1 },
    listOnly: { step: 90, count: 8 },
    radar: { title: 1006, cx: 540, cy: 1168, radius: 128, size: 35 },
  },
} as const;

/** 縦長（20曲）に載せる曲数の上限 */
const LONG_COUNT = 20;

/** 縦長（20曲）の高さ。曲が少ないときも縦長のカードより短くしない */
export function longCardHeight(songCount: number): number {
  const { list, listOnly } = LAYOUT.tall;
  const rows = Math.min(songCount, LONG_COUNT);
  return Math.max(1350, list.y + 57 + (rows - 1) * listOnly.step + 100);
}

/** 総合BPIの変動・主な曲・レーダーの伸びを 1 枚に載せたまとめのカード */
export function drawDayCard(
  ctx: CanvasRenderingContext2D,
  input: ShareCardInput,
  shape: ShareCardShape,
  c: Palette,
): void {
  const base = shape === "long" ? "tall" : shape;
  const l = LAYOUT[base];
  drawTotal(ctx, input, base, c);

  // レーダーが無いときは、その分も曲で埋める
  const { count, step } = input.radar ? l.list : l.listOnly;
  const shown = shape === "long" ? LONG_COUNT : count;
  const heading = { color: c.primary, size: l.list.size, weight: 800 };
  drawText(ctx, input.labels.songs, l.list.x, l.list.y, heading);
  drawSongs(
    ctx,
    sortShareCardSongs(input.songs, input.order).slice(0, shown),
    input,
    c,
    { ...l.list, y: l.list.y + l.list.size * 1.5, step, meta: l.meta },
  );

  if (!input.radar) return;
  drawText(ctx, input.labels.radar, l.list.x, l.radar.title, heading);
  drawRadar(ctx, c, input.radar, l.radar);
}

/** テーマの色の面に、総合BPIと変動、推定順位を描く */
function drawTotal(
  ctx: CanvasRenderingContext2D,
  input: ShareCardInput,
  shape: ShareCardFixedShape,
  c: Palette,
): void {
  const l = LAYOUT[shape];
  const { labels, prevTotalBpi, prevRank } = input;
  const wide = shape === "wide";
  const x = wide ? 44 : PAD;
  const right = l.field.w - x;
  const ink = c.bg;
  const small = wide ? 26 : 34;

  ctx.fillStyle = c.primary;
  ctx.fillRect(0, 0, l.field.w, l.field.h);

  const brand = drawText(ctx, "BPIM2", x, wide ? 64 : l.header.name, {
    color: ink,
    size: l.header.size,
    weight: 800,
  });
  const period = drawText(
    ctx,
    input.period,
    wide ? x : right,
    l.header.period,
    { color: ink, size: small, align: wide ? "left" : "right" },
  );
  if (input.userName) {
    const nameX = wide ? x : x + brand + 24;
    drawText(ctx, input.userName, nameX, l.header.name, {
      color: ink,
      size: small,
      maxWidth: wide ? right - x : right - period - 24 - nameX,
    });
  }

  drawText(ctx, labels.totalBpi, x, l.total.label, { color: ink, size: small });
  drawText(ctx, input.totalBpi.toFixed(2), x - 6, l.total.y, {
    color: ink,
    size: l.total.size,
    weight: 800,
    maxWidth: (l.diff.x || right) - x - 20,
    minSize: 80,
  });
  if (prevTotalBpi !== null) {
    const dx = l.diff.x || x;
    const w = drawText(
      ctx,
      signed(input.totalBpi - prevTotalBpi, 2),
      dx,
      l.diff.y,
      { color: ink, size: l.diff.size, weight: 800 },
    );
    const before = `${labels.prev} ${prevTotalBpi.toFixed(2)}`;
    drawText(ctx, before, wide ? dx + w + 16 : dx, wide ? l.diff.y : 172, {
      color: ink,
      size: small,
    });
  }
  drawBpiGauge(
    ctx,
    ink,
    { x, y: l.gauge.y, w: right - x, h: l.gauge.h },
    input.totalBpi,
    prevTotalBpi,
  );

  const rankX = l.rank.x || x;
  let cursor = rankX;
  const put = (value: string, size: number, gap: number) => {
    cursor += drawText(ctx, value, cursor, l.rank.y, {
      color: ink,
      size,
      weight: 800,
    });
    cursor += gap;
  };
  put(labels.rank, small, 14);
  put(input.rank.toLocaleString(), small * 1.7, 6);
  put(labels.rankUnit, small, 14);
  if (prevRank !== null && prevRank !== input.rank) {
    const up = prevRank > input.rank;
    drawTriangle(ctx, ink, cursor, l.rank.y, small * 0.7, up);
    cursor += small * 0.9;
    put(String(Math.abs(prevRank - input.rank)), small * 1.2, 0);
  }
  drawText(ctx, labels.updated, x, l.updated, {
    color: ink,
    size: small,
    maxWidth: right - x,
    minSize: 18,
  });
}

function drawTriangle(
  ctx: CanvasRenderingContext2D,
  color: string,
  x: number,
  y: number,
  size: number,
  up: boolean,
): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, up ? y : y - size);
  ctx.lineTo(x + size, up ? y : y - size);
  ctx.lineTo(x + size / 2, up ? y - size : y);
  ctx.fill();
}

interface SongListBox {
  x: number;
  right: number;
  /** 1 曲目の曲名の位置と、曲ごとの間隔 */
  y: number;
  step: number;
  size: number;
  /** 曲名の下の、詳細の文字の大きさと行数 */
  meta: { size: number; rows: 1 | 2 };
}

/** 曲を並べる。曲名と BPI の下に、EXスコア・レート・ランクと、今作・歴代との差、BPI の伸びを書く */
function drawSongs(
  ctx: CanvasRenderingContext2D,
  songs: readonly ShareCardSong[],
  { labels }: ShareCardInput,
  c: Palette,
  { x, right, y, step, size, meta }: SongListBox,
): void {
  const textX = x + 24;
  const second = meta.size * 1.2;
  const third = second + meta.size * (meta.rows - 1) * 1.1;

  const growthWidths = songs.map((song, i) => {
    const top = y + i * step;
    ctx.fillStyle = lampPaint(song.clearState, c).fill;
    ctx.fillRect(x, top - size * 0.76, 8, third + size * 0.84);

    const bpiWidth = drawText(ctx, song.bpi.toFixed(2), right, top, {
      color: c.text,
      size: size * 1.25,
      weight: 800,
      align: "right",
    });
    drawText(ctx, song.title, textX, top, {
      color: c.text,
      size,
      maxWidth: right - bpiWidth - 24 - textX,
      minSize: size * 0.8,
    });
    const growth = song.prevBpi === null ? null : song.bpi - song.prevBpi;
    return drawText(
      ctx,
      growth === null ? labels.newRecord : signed(growth, 2),
      right,
      top + second,
      {
        color: growth === null ? c.success : toneOf(growth, c),
        size: meta.size,
        align: "right",
      },
    );
  });

  const score = songs.map((song) => [
    [{ text: `EX ${song.exScore}`, color: c.muted }],
    ...rankCells(song, c),
  ]);
  const diffs = songs.map((song) => diffCells(song, labels, c));
  const options = {
    size: meta.size,
    maxWidth: right - Math.max(0, ...growthWidths) - 24 - textX,
  };
  const lineAt = (offset: number) => (i: number) => y + i * step + offset;
  if (meta.rows === 1) {
    const rows = score.map((cells, i) => [...cells, ...diffs[i]]);
    drawColumns(ctx, rows, textX, lineAt(second), options);
    return;
  }
  drawColumns(ctx, score, textX, lineAt(second), options);
  drawColumns(ctx, diffs, textX, lineAt(third), options);
}

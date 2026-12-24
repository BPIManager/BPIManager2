import type {
  ShareCardInput,
  ShareCardShape,
  ShareCardSong,
} from "@/types/share/card";
import { sortShareCardSongs } from "@/utils/share/shareCardInput";
import {
  PAD,
  drawBpiGauge,
  drawText,
  lampPaint,
  signed,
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
    list: { x: 488, y: 60, step: 88, count: 3, size: 32, right: 1152 },
    radar: { title: 362, cx: 820, cy: 512, radius: 112, size: 30 },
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
    radar: { title: 1006, cx: 540, cy: 1168, radius: 128, size: 35 },
  },
} as const;

/** 総合BPIの変動・主な曲・レーダーの伸びを 1 枚に載せたまとめのカード */
export function drawDayCard(
  ctx: CanvasRenderingContext2D,
  input: ShareCardInput,
  shape: ShareCardShape,
  c: Palette,
): void {
  const l = LAYOUT[shape];
  drawTotal(ctx, input, shape, c);

  // レーダーが無いときは、その分も曲で埋める
  const count = input.radar ? l.list.count : l.list.count + 4;
  drawText(ctx, input.labels.songs, l.list.x, l.list.y, {
    color: c.muted,
    size: l.list.size * 0.76,
  });
  sortShareCardSongs(input.songs, input.order)
    .slice(0, count)
    .forEach((song, i) =>
      drawSongRow(ctx, song, input, c, {
        x: l.list.x,
        right: l.list.right,
        y: l.list.y + l.list.size * 1.5 + i * l.list.step,
        size: l.list.size,
      }),
    );

  if (!input.radar) return;
  drawText(ctx, input.labels.radar, l.list.x, l.radar.title, {
    color: c.muted,
    size: l.list.size * 0.76,
  });
  drawRadar(ctx, c, input.radar, l.radar);
}

/** テーマの色の面に、総合BPIと変動、推定順位を描く */
function drawTotal(
  ctx: CanvasRenderingContext2D,
  input: ShareCardInput,
  shape: ShareCardShape,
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

/** 1 曲を 2 段で描く。上の段は曲名と BPI、下の段は EXスコア・歴代との差・BPI の伸び */
function drawSongRow(
  ctx: CanvasRenderingContext2D,
  song: ShareCardSong,
  { labels }: ShareCardInput,
  c: Palette,
  { x, right, y, size }: { x: number; right: number; y: number; size: number },
): void {
  const small = size * 0.8;
  const y2 = y + size * 1.05;
  const textX = x + 24;
  const toneOf = (diff: number) =>
    diff > 0 ? c.success : diff < 0 ? c.danger : c.muted;

  ctx.fillStyle = lampPaint(song.clearState, c).fill;
  ctx.fillRect(x, y - size * 0.8, 8, size * 1.95);

  const isNew = song.prevBpi === null;
  const growth = isNew ? 0 : song.bpi - (song.prevBpi ?? 0);
  const bpiWidth = drawText(ctx, song.bpi.toFixed(2), right, y, {
    color: c.text,
    size: size * 1.25,
    weight: 800,
    align: "right",
  });
  drawText(ctx, song.title, textX, y, {
    color: c.text,
    size,
    maxWidth: right - bpiWidth - 24 - textX,
    minSize: size * 0.8,
  });
  drawText(ctx, isNew ? labels.newRecord : signed(growth, 2), right, y2, {
    color: isNew ? c.success : toneOf(growth),
    size: small,
    align: "right",
  });

  let cursor = textX;
  const put = (value: string, color: string, gap: number) => {
    cursor += drawText(ctx, value, cursor, y2, { color, size: small }) + gap;
  };
  put(`EX ${song.exScore}`, c.muted, small * 0.9);
  if (song.bestDiff !== null) {
    put(labels.best, c.muted, small * 0.3);
    put(signed(song.bestDiff), toneOf(song.bestDiff), 0);
  }
}

import type { ShareCardInput, ShareCardShape } from "@/types/share/card";
import {
  PAD,
  drawHeader,
  drawText,
  lampPaint,
  signed,
  type Palette,
} from "./_shared";

/** ランプの色の面に単曲BPIを大きく置いた、1 曲だけのカード */
export function drawSongCard(
  ctx: CanvasRenderingContext2D,
  input: ShareCardInput,
  shape: ShareCardShape,
  c: Palette,
): void {
  const { width, height } = ctx.canvas;
  const song = input.songs[input.songIndex];
  if (!song) return;
  const { labels } = input;
  const wide = shape === "wide";
  const { fill, ink } = lampPaint(song.clearState, c);

  // ランプの色の面と、右下から広がる円弧
  const panelX = wide ? 690 : 0;
  const panelY = wide ? 0 : 790;
  ctx.save();
  ctx.beginPath();
  ctx.rect(panelX, panelY, width - panelX, height - panelY);
  ctx.clip();
  ctx.fillStyle = fill;
  ctx.fillRect(panelX, panelY, width - panelX, height - panelY);
  ctx.strokeStyle = ink;
  for (let i = 0; i < 9; i++) {
    const major = i % 3 === 0;
    ctx.globalAlpha = major ? 0.2 : 0.1;
    ctx.lineWidth = major ? 9 : 3;
    ctx.beginPath();
    ctx.arc(width - 30, height - 20, 70 + i * 48, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  const right = wide ? panelX - 48 : width - PAD;
  drawHeader(ctx, c, input, right, wide ? 84 : 104, wide ? 30 : 42);

  drawText(ctx, song.title, PAD, wide ? 214 : 270, {
    color: c.text,
    size: wide ? 72 : 110,
    weight: 900,
    maxWidth: right - PAD,
    minSize: 36,
  });
  drawText(ctx, song.chart, PAD, wide ? 262 : 336, {
    color: c.muted,
    size: wide ? 28 : 38,
  });
  drawText(ctx, labels.exScore, PAD, wide ? 336 : 440, {
    color: c.muted,
    size: wide ? 28 : 38,
  });
  drawText(ctx, String(song.exScore), PAD - 6, wide ? 486 : 646, {
    color: c.text,
    size: wide ? 176 : 262,
    maxWidth: right - PAD,
    minSize: 80,
  });
  const isNew = song.exDiff === null;
  drawText(
    ctx,
    isNew ? labels.newRecord : signed(song.exDiff ?? 0),
    PAD,
    wide ? 570 : 740,
    {
      color: isNew || (song.exDiff ?? 0) > 0 ? c.success : c.muted,
      size: wide ? 58 : 74,
    },
  );

  const x = wide ? panelX + 56 : PAD;
  const panelWidth = width - PAD - x;
  drawText(ctx, song.clearState ?? "", x, wide ? 84 : 880, {
    color: ink,
    size: wide ? 40 : 52,
    maxWidth: panelWidth,
    minSize: 28,
  });
  drawText(ctx, labels.songBpi, x, wide ? 336 : 990, {
    color: ink,
    size: wide ? 28 : 40,
  });
  drawText(ctx, song.bpi.toFixed(2), x - 6, wide ? 486 : 1180, {
    color: ink,
    size: wide ? 136 : 220,
    maxWidth: panelWidth,
    minSize: 80,
  });
  if (song.prevBpi !== null) {
    drawText(ctx, signed(song.bpi - song.prevBpi, 2), x, wide ? 570 : 1276, {
      color: ink,
      size: wide ? 58 : 78,
    });
  }
}

import type { ShareCardInput, ShareCardFixedShape } from "@/types/share/card";
import {
  PAD,
  diffCells,
  drawBpiGauge,
  drawColumns,
  drawText,
  lampPaint,
  rankCells,
  signed,
  type Palette,
} from "./_shared";

/** ランプの色の面に単曲BPIを大きく置いた、1 曲だけのカード */
export function drawSongCard(
  ctx: CanvasRenderingContext2D,
  input: ShareCardInput,
  shape: ShareCardFixedShape,
  c: Palette,
): void {
  const { width, height } = ctx.canvas;
  const song = input.songs[input.songIndex];
  if (!song) return;
  const { labels } = input;
  const wide = shape === "wide";
  const { fill, ink } = lampPaint(song.clearState, c);

  // クリアランプの色の面
  const panelX = wide ? 690 : 0;
  const panelY = wide ? 0 : 790;
  ctx.fillStyle = fill;
  ctx.fillRect(panelX, panelY, width - panelX, height - panelY);

  const right = wide ? panelX - 48 : width - PAD;
  const headY = wide ? 84 : 104;
  const headSize = wide ? 30 : 42;
  const small = headSize * 0.86;
  const periodWidth = drawText(ctx, input.period, right, headY, {
    color: c.muted,
    size: small,
    align: "right",
  });
  const nameX =
    PAD +
    24 +
    drawText(ctx, "BPIM2", PAD, headY, {
      color: c.primary,
      size: headSize,
      weight: 800,
    });
  if (input.userName) {
    drawText(ctx, input.userName, nameX, headY, {
      color: c.muted,
      size: small,
      maxWidth: right - periodWidth - 24 - nameX,
    });
  }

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
  drawText(ctx, labels.exScore, PAD, wide ? 324 : 416, {
    color: c.muted,
    size: wide ? 28 : 38,
  });
  drawText(ctx, String(song.exScore), PAD - 6, wide ? 464 : 606, {
    color: c.text,
    size: wide ? 168 : 240,
    maxWidth: right - PAD,
    minSize: 80,
  });
  const maxWidth = right - PAD;
  drawColumns(ctx, [rankCells(song, c)], PAD, () => (wide ? 522 : 676), {
    size: wide ? 34 : 46,
    maxWidth,
  });
  const newRecord =
    song.exDiff === null
      ? [[{ text: labels.newRecord, color: c.success }]]
      : [];
  drawColumns(
    ctx,
    [[...newRecord, ...diffCells(song, labels, c)]],
    PAD,
    () => (wide ? 598 : 752),
    { size: wide ? 46 : 56, maxWidth },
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
    drawText(ctx, signed(song.bpi - song.prevBpi, 2), x, wide ? 570 : 1262, {
      color: ink,
      size: wide ? 58 : 78,
    });
  }
  drawBpiGauge(
    ctx,
    ink,
    { x, y: wide ? 602 : 1288, w: panelWidth, h: wide ? 24 : 32 },
    song.bpi,
    song.prevBpi,
  );
}

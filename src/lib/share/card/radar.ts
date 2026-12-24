import type { RadarGrowthCategoryEntry } from "@/types/logs/radarGrowth";
import { relativeRadarDomain, toRelativeBpi } from "@/lib/radar/relative";
import { drawText, signed, type Palette } from "./_shared";

interface RadarBox {
  cx: number;
  cy: number;
  radius: number;
  /** 項目名の文字の大きさ。値はこれより大きく描く */
  size: number;
}

/**
 * 更新前を正六角形、更新後をその上に重ねた形で描き、頂点の横に更新後の値と伸びを書く。
 * 形は更新前との比（画面の「相対」と同じ計算）なので、小さな伸びも見える
 */
export function drawRadar(
  ctx: CanvasRenderingContext2D,
  c: Palette,
  entries: readonly RadarGrowthCategoryEntry[],
  { cx, cy, radius, size }: RadarBox,
): void {
  const relative = entries.map((e) => toRelativeBpi(e.before, e.after));
  const [low, high] = relativeRadarDomain(relative);
  const point = (i: number, value: number) => {
    const angle = -Math.PI / 2 + (i * Math.PI * 2) / entries.length;
    const r = ((value - low) / (high - low)) * radius;
    return { x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r };
  };
  const trace = (values: readonly number[]) => {
    ctx.beginPath();
    values.forEach((value, i) => {
      const { x, y } = point(i, value);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
  };

  ctx.save();
  ctx.lineJoin = "round";
  trace(entries.map(() => high));
  ctx.fillStyle = c.surface;
  ctx.fill();
  trace(relative);
  ctx.fillStyle = c.primary;
  ctx.fill();
  trace(entries.map(() => 1));
  ctx.globalAlpha = 0.85;
  ctx.strokeStyle = c.bg;
  ctx.lineWidth = 4;
  ctx.setLineDash([10, 7]);
  ctx.stroke();
  ctx.restore();

  entries.forEach((entry, i) => {
    const { x, y } = point(i, high);
    const side = Math.sign(Math.round(x - cx));
    // 上下の頂点は横に置く場所が無いので、右へずらして辺の外側に置く
    const left = side < 0;
    const tx = side === 0 ? cx + radius * 0.4 : x + side * size * 0.8;
    const ty =
      side === 0
        ? y + (y < cy ? -size * 0.5 : 0)
        : y - (y > cy ? size * 0.55 : 0);
    const align = left ? "right" : "left";
    drawText(ctx, entry.category, tx, ty, {
      color: c.muted,
      size: size * 0.8,
      align,
    });
    const value = entry.after.toFixed(2);
    const diff = signed(entry.diff, 2);
    const y2 = ty + size * 1.1;
    const gap = size * 0.4;
    const diffColor =
      entry.diff > 0 ? c.success : entry.diff < 0 ? c.danger : c.muted;
    if (left) {
      const w = drawText(ctx, diff, tx, y2, { color: diffColor, size, align });
      drawText(ctx, value, tx - w - gap, y2, { color: c.text, size, align });
    } else {
      const w = drawText(ctx, value, tx, y2, { color: c.text, size, align });
      drawText(ctx, diff, tx + w + gap, y2, { color: diffColor, size, align });
    }
  });
}

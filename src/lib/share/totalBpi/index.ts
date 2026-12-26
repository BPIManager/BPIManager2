import type {
  TotalBpiShareInput,
  TotalBpiSharePanel,
} from "@/types/share/totalBpi";
import {
  drawText,
  fontFamily,
  loadFonts,
  readPalette,
  type Palette,
} from "../card/_shared";

/** X のタイムラインで切られない 16:9 */
const WIDTH = 1200;
const HEIGHT = 675;
const PAD = 44;
/** 曲を並べる暗い帯の上端 */
const SONGS_Y = 456;
/** 推移の線が動く範囲。早くから高い値でも、上の見出しと下の数字にかからない高さにする */
const TRAIL = { top: 152, bottom: 334, flat: 243 };

type Colors = Palette & Record<TotalBpiSharePanel["tone"], string>;

/** 選んだテーマの色と、総合BPIの面の色（bpi-hero-color）。見えない要素にテーマを当てて読む */
function readColors(theme: string): Colors {
  const scope = document.createElement("div");
  scope.dataset.theme = theme;
  scope.hidden = true;
  document.body.append(scope);
  const hero = (tone: TotalBpiSharePanel["tone"]) => {
    const probe = document.createElement("span");
    probe.className = "bpi-hero-color";
    probe.dataset.tone = tone;
    probe.style.color = "var(--bpi-hero)";
    scope.append(probe);
    return getComputedStyle(probe).color;
  };
  const colors = {
    ...readPalette(scope),
    complement: hero("complement"),
    base: hero("base"),
  };
  scope.remove();
  return colors;
}

/** 推移の点を、線を描く位置に直す */
export function trailPoints(
  trail: TotalBpiSharePanel["trail"],
  left: number,
  right: number,
): { x: number; y: number }[] {
  if (trail.length < 2) return [];
  const values = trail.map((p) => p.bpi);
  const low = Math.min(...values);
  const range = Math.max(...values) - low;
  const start = trail[0].time;
  const span = trail[trail.length - 1].time - start || 1;
  return trail.map((p) => ({
    x: left + ((p.time - start) / span) * (right - left),
    y:
      range === 0
        ? TRAIL.flat
        : TRAIL.bottom - ((p.bpi - low) / range) * (TRAIL.bottom - TRAIL.top),
  }));
}

function drawTrail(
  ctx: CanvasRenderingContext2D,
  trail: TotalBpiSharePanel["trail"],
  x: number,
  width: number,
  color: string,
): void {
  const points = trailPoints(trail, x, x + width - 54);
  if (points.length === 0) return;
  const last = points[points.length - 1];
  const trace = () => {
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    points.slice(1).forEach((p, i) => {
      const mid = (points[i].x + p.x) / 2;
      ctx.bezierCurveTo(mid, points[i].y, mid, p.y, p.x, p.y);
    });
  };
  const dot = (radius: number, alpha: number) => {
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(last.x, last.y, radius, 0, Math.PI * 2);
    ctx.fill();
  };

  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = 6;
  ctx.lineJoin = "round";
  trace();
  ctx.lineTo(x + width, last.y);
  ctx.lineTo(x + width, SONGS_Y);
  ctx.lineTo(x, SONGS_Y);
  ctx.closePath();
  ctx.globalAlpha = 0.14;
  ctx.fill();
  trace();
  ctx.globalAlpha = 0.7;
  ctx.stroke();
  dot(30, 0.3);
  dot(13, 1);
  ctx.restore();
}

/** 曲名を maxWidth に収めて描く。省略するときも、末尾の難易度は残す */
function drawTitle(
  ctx: CanvasRenderingContext2D,
  title: string,
  x: number,
  y: number,
  color: string,
  maxWidth: number,
): void {
  const chart = title.match(/\[[HAL]\]$/)?.[0] ?? "";
  const size = 30;
  ctx.font = `700 ${size}px ${fontFamily()}`;
  const chartWidth = ctx.measureText(chart).width + 10;
  const width = drawText(
    ctx,
    title.slice(0, title.length - chart.length).trimEnd(),
    x,
    y,
    { color, size, minSize: 24, maxWidth: maxWidth - chartWidth },
  );
  drawText(ctx, chart, x + width + 10, y, { color, size: 26 });
}

function drawPanel(
  ctx: CanvasRenderingContext2D,
  input: TotalBpiShareInput,
  panel: TotalBpiSharePanel,
  x: number,
  width: number,
  c: Colors,
): void {
  const fill = c[panel.tone];
  const left = x + PAD;
  const right = x + width - PAD;
  ctx.fillStyle = fill;
  ctx.fillRect(x, 0, width, SONGS_Y);
  drawTrail(ctx, panel.trail, x, width, c.text);

  drawText(ctx, panel.label, left, 126, { color: c.bg, size: 32 });
  drawText(ctx, panel.bpi?.toFixed(2) ?? "-", left - 6, 300, {
    color: c.bg,
    size: 148,
    weight: 800,
    maxWidth: width - PAD * 2,
    minSize: 100,
  });
  const column = (width - PAD) / 3;
  panel.stats.forEach(({ label, value }, i) => {
    const at = left + i * column;
    drawText(ctx, label, at, 378, {
      color: c.bg,
      size: 25,
      maxWidth: column - 12,
      minSize: 18,
    });
    drawText(ctx, value, at, 428, {
      color: c.bg,
      size: 46,
      weight: 800,
      maxWidth: column - 12,
      minSize: 30,
    });
  });

  // 地の色に面の色を薄く重ね、どちらのレベルの曲かを示す
  ctx.save();
  ctx.fillStyle = fill;
  ctx.globalAlpha = 0.1;
  ctx.fillRect(x, SONGS_Y, width, HEIGHT - SONGS_Y);
  ctx.restore();
  drawText(ctx, input.songsLabel, left, 499, { color: fill, size: 25 });
  if (panel.songs.length === 0)
    drawText(ctx, input.emptyLabel, left, 548, { color: c.muted, size: 28 });
  panel.songs.forEach((song, i) => {
    const y = 548 + i * 48;
    drawTitle(ctx, song.title, left, y, c.text, right - left - 140);
    drawText(ctx, song.bpi.toFixed(2), right, y + 1, {
      color: fill,
      size: 38,
      weight: 800,
      align: "right",
    });
  });
}

/**
 * レベルごとの総合BPIを横に並べた画像を、input.theme の色で PNG にする。
 * @returns 作れなかったときは null
 */
export async function renderTotalBpiImage(
  input: TotalBpiShareInput,
): Promise<Blob | null> {
  await loadFonts(
    [
      "BPIM2 0123456789+-.…[HAL]",
      input.date,
      input.userName ?? "",
      input.songsLabel,
      input.emptyLabel,
      ...input.panels.flatMap((p) => [
        p.label,
        ...p.stats.map((s) => s.label + s.value),
        ...p.songs.map((s) => s.title),
      ]),
    ].join(""),
  );
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const c = readColors(input.theme);
  ctx.fillStyle = c.bg;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  const width = WIDTH / input.panels.length;
  input.panels.forEach((panel, i) =>
    drawPanel(ctx, input, panel, i * width, width, c),
  );

  drawText(ctx, "BPIM2", PAD, 66, { color: c.bg, size: 34, weight: 800 });
  const dateWidth = drawText(ctx, input.date, WIDTH - PAD, 66, {
    color: c.bg,
    size: 30,
    align: "right",
  });
  if (input.userName)
    drawText(ctx, input.userName, WIDTH - PAD - dateWidth - 28, 66, {
      color: c.bg,
      size: 30,
      align: "right",
      maxWidth: width - PAD * 2 - dateWidth - 28,
      minSize: 22,
    });
  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}

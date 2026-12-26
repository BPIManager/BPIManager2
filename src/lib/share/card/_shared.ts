import type { ShareCardLabels, ShareCardSong } from "@/types/share/card";
import { rankSpan } from "@/utils/songs/rankSpan";

/**
 * テーマの色
 *
 * @param scope - 色を読む要素。省略すると今のテーマ
 */
export function readPalette(scope: Element = document.documentElement) {
  const style = getComputedStyle(scope);
  const color = (name: string) =>
    `hsl(${style.getPropertyValue(`--bpim-${name}`).trim()})`;
  return {
    bg: color("bg"),
    surface: color("surface"),
    text: color("text"),
    muted: color("text-muted"),
    subtle: color("text-subtle"),
    primary: color("primary"),
    overlay: color("overlay"),
    success: color("success"),
    danger: color("danger"),
  };
}
export type Palette = ReturnType<typeof readPalette>;

/** ランプの塗りと、その上に置く文字の色（LampBar と同じ割り当て） */
export function lampPaint(clearState: string | null, c: Palette) {
  const dark = "#1a1400";
  switch (clearState) {
    case "ASSIST CLEAR":
      return { fill: "#a855f7", ink: "#fff" };
    case "EASY CLEAR":
      return { fill: "#22c55e", ink: dark };
    case "CLEAR":
      return { fill: c.primary, ink: "#fff" };
    case "HARD CLEAR":
      return { fill: c.danger, ink: "#fff" };
    case "EX HARD CLEAR":
      return { fill: "#eab308", ink: dark };
    case "FULLCOMBO CLEAR":
      return { fill: "#fde68a", ink: dark };
    default:
      return { fill: c.subtle, ink: "#fff" };
  }
}

export const signed = (value: number, digits = 0): string =>
  `${value > 0 ? "+" : ""}${value.toFixed(digits)}`;

/** 画面の本文と同じ書体 */
export const fontFamily = (): string =>
  getComputedStyle(document.body).fontFamily || "sans-serif";

const FONT_TIMEOUT_MS = 2500;

/** 使う文字のフォントを読み込む。遅いときは待たずに手元のフォントで描く */
export async function loadFonts(text: string): Promise<void> {
  const family = fontFamily();
  const load = Promise.all(
    [600, 700, 800].map((w) =>
      document.fonts.load(`${w} 40px ${family}`, text),
    ),
  ).catch(() => []);
  await Promise.race([
    load,
    new Promise((resolve) => setTimeout(resolve, FONT_TIMEOUT_MS)),
  ]);
}

export interface TextOptions {
  color: string;
  size: number;
  weight?: number;
  align?: CanvasTextAlign;
  /** この幅に収まるまで minSize を下限に小さくし、それでも長ければ省略する */
  maxWidth?: number;
  minSize?: number;
}

/** 文字を描き、描いた幅を返す */
export function drawText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  { color, size, weight = 700, align = "left", maxWidth, minSize }: TextOptions,
): number {
  const family = fontFamily();
  let px = size;
  const setFont = () => {
    ctx.font = `${weight} ${px}px ${family}`;
  };
  setFont();
  let shown = text;
  if (maxWidth !== undefined) {
    while (px > (minSize ?? size) && ctx.measureText(shown).width > maxWidth) {
      px -= 2;
      setFont();
    }
    const chars = [...text];
    while (chars.length > 0 && ctx.measureText(shown).width > maxWidth) {
      chars.pop();
      shown = `${chars.join("").trimEnd()}…`;
    }
  }
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.fillText(shown, x, y);
  return ctx.measureText(shown).width;
}

export interface TextPart {
  text: string;
  color: string;
}
/** 1 列ぶんの文字。色の違う文字を続けて書ける。空ならその列を空けておく */
export type TextCell = TextPart[];

/** 列の間隔と、同じ列の文字の間隔（文字の大きさに対する割合） */
const COLUMN_GAP = 0.8;
const PART_GAP = 0.3;

/**
 * 複数の行を、桁数が違っても列の位置がそろうように描く。maxWidth を超えるときは、全体を収まる大きさにする
 *
 * @param rows - 行ごとの列。どの行も同じ列数にする
 * @param yOf - 行の位置
 */
export function drawColumns(
  ctx: CanvasRenderingContext2D,
  rows: readonly TextCell[][],
  x: number,
  yOf: (row: number) => number,
  { size, maxWidth }: { size: number; maxWidth: number },
): void {
  ctx.font = `700 ${size}px ${fontFamily()}`;
  const widthOf = (cell: TextCell) =>
    cell.reduce(
      (sum, p, i) =>
        sum + ctx.measureText(p.text).width + (i > 0 ? PART_GAP * size : 0),
      0,
    );
  const widths = (rows[0] ?? []).map((_, col) =>
    Math.max(...rows.map((cells) => widthOf(cells[col]))),
  );
  const total = widths
    .filter((w) => w > 0)
    .reduce((sum, w, i) => sum + w + (i > 0 ? COLUMN_GAP * size : 0), 0);
  const scale = Math.min(1, maxWidth / total);
  const px = size * scale;

  rows.forEach((cells, row) => {
    let left = x;
    cells.forEach((cell, col) => {
      let cursor = left;
      for (const { text, color } of cell)
        cursor +=
          drawText(ctx, text, cursor, yOf(row), { color, size: px }) +
          PART_GAP * px;
      if (widths[col] > 0) left += widths[col] * scale + COLUMN_GAP * px;
    });
  });
}

export const toneOf = (diff: number, c: Palette): string =>
  diff > 0 ? c.success : diff < 0 ? c.danger : c.muted;

/** スコアレートと、DJ RANK の超過分・理論値（または次のランク）までの差 */
export function rankCells(song: ShareCardSong, c: Palette): TextCell[] {
  const { from, to } = rankSpan(song.exScore, song.maxScore);
  const rate = (song.exScore / song.maxScore) * 100;
  return [
    [{ text: `${rate.toFixed(2)}%`, color: c.text }],
    [{ text: `${from.label}+${from.value}`, color: c.text }],
    [{ text: `${to.label}-${to.value}`, color: c.muted }],
  ];
}

/** 今作の前の記録との差と、歴代ベストとの差。比べる記録が無い列は空にする */
export function diffCells(
  song: ShareCardSong,
  labels: ShareCardLabels,
  c: Palette,
): TextCell[] {
  const cell = (label: string, diff: number | null): TextCell =>
    diff === null
      ? []
      : [
          { text: label, color: c.muted },
          { text: signed(diff), color: toneOf(diff, c) },
        ];
  return [cell(labels.current, song.exDiff), cell(labels.best, song.bestDiff)];
}

/** カードの外側の余白 */
export const PAD = 56;

/** 伸びが細すぎて見えなくならないように、最低でもこの BPI の幅で塗る */
const MIN_GROWTH_BPI = 2;

/** 0〜100 のゲージを両端の数字つきで描く。from から bpi までを伸びた分として濃く塗る */
export function drawBpiGauge(
  ctx: CanvasRenderingContext2D,
  color: string,
  { x, y, w, h }: { x: number; y: number; w: number; h: number },
  bpi: number,
  from: number | null,
): void {
  const label = { color, size: h * 0.9 };
  const baseline = y + h * 0.82;
  const left = x + drawText(ctx, "0", x, baseline, label) + h * 0.4;
  const right =
    x +
    w -
    drawText(ctx, "100", x + w, baseline, { ...label, align: "right" }) -
    h * 0.4;
  const minGrowth = ((right - left) * MIN_GROWTH_BPI) / 100;
  const xOf = (value: number) =>
    left + (Math.max(0, Math.min(100, value)) / 100) * (right - left);

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(left, y, right - left, h, h / 2);
  ctx.clip();
  ctx.fillStyle = color;
  const fill = (start: number, end: number, alpha: number) => {
    ctx.globalAlpha = alpha;
    ctx.fillRect(start, y, end - start, h);
  };
  fill(xOf(bpi), right, 0.2);
  const base = Math.min(from ?? bpi, bpi);
  fill(left, xOf(base), from === null ? 1 : 0.55);
  if (from !== null && bpi > from)
    fill(Math.min(xOf(base), xOf(bpi) - minGrowth), xOf(bpi), 1);
  ctx.restore();
}

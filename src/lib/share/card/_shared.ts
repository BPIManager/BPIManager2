const cssVar = (name: string): string =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** 今のテーマの色 */
export function readPalette() {
  const color = (name: string) => `hsl(${cssVar(`--bpim-${name}`)})`;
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

/** 英数字は数値の書体、日本語は本文の書体で出す */
export const fontFamily = (): string =>
  `Oxanium, ${getComputedStyle(document.body).fontFamily || "sans-serif"}`;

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

/** カードの外側の余白 */
export const PAD = 56;

/** ゲージの 1 目盛りが表す BPI。0〜100 を 50 目盛りにする */
const BPI_PER_SEGMENT = 2;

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
  const count = 100 / BPI_PER_SEGMENT;
  const step = (right - left) / count;
  const xOf = (value: number) =>
    left + (Math.max(0, Math.min(100, value)) / 100) * (right - left);

  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < count; i++) {
    // 10 ごとに切れ目を広げて、数えやすくする
    const gap = i % 5 === 4 ? step * 0.5 : step * 0.24;
    ctx.rect(left + i * step, y, step - gap, h);
  }
  ctx.clip();
  ctx.fillStyle = color;
  const fill = (start: number, end: number, alpha: number) => {
    ctx.globalAlpha = alpha;
    ctx.fillRect(start, y, end - start, h);
  };
  fill(xOf(bpi), right, 0.2);
  const base = Math.min(from ?? bpi, bpi);
  fill(left, xOf(base), from === null ? 1 : 0.55);
  // 伸びが細すぎて見えなくならないように、最低でも 1 目盛り分の幅で塗る
  if (from !== null && bpi > from)
    fill(Math.min(xOf(base), xOf(bpi) - step), xOf(bpi), 1);
  ctx.restore();
}

import type { ShareCardSong } from "@/types/share/card";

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

/** 前の記録からの BPI の伸び。初めての記録は 0 として並べる */
export const growthOf = (song: ShareCardSong): number =>
  song.prevBpi === null ? 0 : song.bpi - song.prevBpi;

export const fontFamily = (): string =>
  getComputedStyle(document.body).fontFamily || "sans-serif";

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

/** 上端の帯。左に BPIM2 と名前、右に更新した日 */
export function drawHeader(
  ctx: CanvasRenderingContext2D,
  c: Palette,
  input: { userName: string | null; period: string },
  right: number,
  y: number,
  size: number,
): void {
  const small = Math.round(size * 0.86);
  const periodWidth = drawText(ctx, input.period, right, y, {
    color: c.muted,
    size: small,
    align: "right",
  });
  const logoWidth = drawText(ctx, "BPIM2", PAD, y, { color: c.text, size });
  if (!input.userName) return;
  const x = PAD + logoWidth + 22;
  drawText(ctx, input.userName, x, y, {
    color: c.muted,
    size: small,
    maxWidth: right - periodWidth - 24 - x,
  });
}

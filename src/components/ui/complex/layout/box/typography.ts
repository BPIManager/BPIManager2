/**
 * 文字の役割（textStyle）と色の意味（tone）。サイズ・太さ・行間・色はここだけで決める（決定記録 0018）
 */
export const TEXT_STYLES = {
  /** 補足の小さな文字 */
  caption: "text-2xs",
  /** 小見出し・項目名・バッジの文字 */
  label: "text-2xs font-bold",
  /** 本文 */
  body: "text-xs",
  /** 本文の中で目立たせる文字・一覧の主な項目 */
  bodyStrong: "text-xs font-bold",
  /** 少し大きい本文・説明 */
  lead: "text-sm",
  /** カード・まとまりの見出し */
  heading: "text-sm font-bold",
  /** ページ内の大きな見出し */
  title: "text-lg font-bold",
  /** 大きな数値・強い見出し */
  display: "text-xl font-bold md:text-2xl",
  /** いちばん大きな数値 */
  hero: "text-3xl font-black leading-none md:text-4xl",
  /** 見出しのすぐ下に詰めて置く大きな数値 */
  displayTight: "text-lg font-bold leading-none md:text-2xl",
  /** 見出しと displayTight の 2 行の隣に置き、その高さを 1 行で埋める数値 */
  heroLg: "text-4xl font-black leading-none tracking-tight md:text-5xl",
  /** 親の大きさのまま太くする */
  strong: "font-bold",
} as const;

export const TONES = {
  default: "text-bpim-text",
  muted: "text-bpim-muted",
  subtle: "text-bpim-subtle",
  primary: "text-bpim-primary",
  success: "text-bpim-success",
  warning: "text-bpim-warning",
  danger: "text-bpim-danger",
  info: "text-bpim-info",
  /** 文字色の背景（塗りのボタン・バッジ）の上 */
  inverse: "text-bpim-bg",
  /** 濃い色の塗りの上の白 */
  onAccent: "text-white",
} as const;

/** 触れたとき（自分か、group の親に触れたとき）の文字色 */
export const HOVER_TONES = {
  default: "hover:text-bpim-text group-hover:text-bpim-text",
  primary: "hover:text-bpim-primary group-hover:text-bpim-primary",
  danger: "hover:text-bpim-danger group-hover:text-bpim-danger",
} as const;

export type TextStyle = keyof typeof TEXT_STYLES;
export type Tone = keyof typeof TONES;

export interface TypographyProps {
  /** 文字の役割。サイズ・太さはここで決まる */
  textStyle?: TextStyle;
  /** 文字色の意味 */
  tone?: Tone;
  /** 数値の書体（等幅・桁揃え） */
  numeric?: boolean;
  /** 複数行の文の行間 */
  prose?: boolean;
  /** 触れたときの文字色（押せる行・カードの中の文字） */
  hoverTone?: keyof typeof HOVER_TONES;
}

/**
 * typography の props をクラスにする
 * @returns className はクラスの並び、rest は typography 以外の props
 */
export function resolveTypography<P extends TypographyProps>(
  props: P,
): { className: string; rest: Omit<P, keyof TypographyProps> } {
  const { textStyle, tone, numeric, prose, hoverTone, ...rest } = props;
  const classes = [
    textStyle && TEXT_STYLES[textStyle],
    tone && TONES[tone],
    numeric && "font-mono tabular-nums",
    prose && "leading-relaxed",
    hoverTone && `transition-colors ${HOVER_TONES[hoverTone]}`,
  ].filter(Boolean);
  return { className: classes.join(" "), rest };
}

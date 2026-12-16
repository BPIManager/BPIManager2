/**
 * 区切り線。色は bpim-border に固定し、引く辺だけを選ぶ（決定記録 0018）
 * betweenY・betweenX は子どうしの間に引く
 */
const RULES = {
  top: "border-t border-bpim-border",
  bottom: "border-b border-bpim-border",
  left: "border-l border-bpim-border",
  right: "border-r border-bpim-border",
  x: "border-x border-bpim-border",
  y: "border-y border-bpim-border",
  betweenY: "divide-y divide-bpim-border",
  betweenX: "divide-x divide-bpim-border",
  /** 縦に積むと横線、コンテナ幅 @3xl で横に並ぶと縦線 */
  betweenFlip: "divide-y divide-bpim-border @3xl:divide-x @3xl:divide-y-0",
} as const;

/** 薄くする段。hidden は group の hover 等で出すときの初期状態 */
const DIMS = {
  hidden: "opacity-0",
  /** ふだんは隠し、group に触れたとき・フォーカスしたときに出す */
  reveal: "opacity-0 group-hover:opacity-100 focus-visible:opacity-100",
  max: "opacity-20",
  strong: "opacity-40",
  medium: "opacity-60",
  light: "opacity-80",
} as const;

export type Rule = keyof typeof RULES;
export type Dim = keyof typeof DIMS;

export interface RuleProps {
  /** 区切り線を引く辺 */
  rule?: Rule;
  /** 薄くする（不活性・装飾）。変化は opacity だけをトランジションする */
  dim?: Dim;
}

/**
 * rule・dim の props をクラスにする
 * @returns className はクラスの並び、rest は rule・dim 以外の props
 */
export function resolveRule<P extends RuleProps>(
  props: P,
): { className: string; rest: Omit<P, keyof RuleProps> } {
  const { rule, dim, ...rest } = props;
  const classes = [
    rule && RULES[rule],
    dim && `${DIMS[dim]} transition-opacity`,
  ].filter(Boolean);
  return { className: classes.join(" "), rest };
}

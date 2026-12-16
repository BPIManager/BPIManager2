/**
 * 枠を持たない入れ物の内側の余白。段は Surface・DashCard の padding と同じ名前（決定記録 0018）
 * 3xl は空の状態・読み込み中、4xl はページの区切りの縦の余白
 */
const STEPS = [
  "none",
  "xs",
  "sm",
  "md",
  "lg",
  "xl",
  "2xl",
  "3xl",
  "4xl",
] as const;

// クラス名を書き切っておく（Tailwind が拾えるように）。並びは STEPS と同じ
const CLASSES = {
  pad: {
    base: "p-0 p-1 p-2 p-3 p-4 p-6 p-8 p-12 p-16",
    md: "md:p-0 md:p-1 md:p-2 md:p-3 md:p-4 md:p-6 md:p-8 md:p-12 md:p-16",
    lg: "lg:p-0 lg:p-1 lg:p-2 lg:p-3 lg:p-4 lg:p-6 lg:p-8 lg:p-12 lg:p-16",
  },
  padX: {
    base: "px-0 px-1 px-2 px-3 px-4 px-6 px-8 px-12 px-16",
    md: "md:px-0 md:px-1 md:px-2 md:px-3 md:px-4 md:px-6 md:px-8 md:px-12 md:px-16",
    lg: "lg:px-0 lg:px-1 lg:px-2 lg:px-3 lg:px-4 lg:px-6 lg:px-8 lg:px-12 lg:px-16",
  },
  padY: {
    base: "py-0 py-1 py-2 py-3 py-4 py-6 py-8 py-12 py-16",
    md: "md:py-0 md:py-1 md:py-2 md:py-3 md:py-4 md:py-6 md:py-8 md:py-12 md:py-16",
    lg: "lg:py-0 lg:py-1 lg:py-2 lg:py-3 lg:py-4 lg:py-6 lg:py-8 lg:py-12 lg:py-16",
  },
  padT: {
    base: "pt-0 pt-1 pt-2 pt-3 pt-4 pt-6 pt-8 pt-12 pt-16",
    md: "md:pt-0 md:pt-1 md:pt-2 md:pt-3 md:pt-4 md:pt-6 md:pt-8 md:pt-12 md:pt-16",
    lg: "lg:pt-0 lg:pt-1 lg:pt-2 lg:pt-3 lg:pt-4 lg:pt-6 lg:pt-8 lg:pt-12 lg:pt-16",
  },
  padB: {
    base: "pb-0 pb-1 pb-2 pb-3 pb-4 pb-6 pb-8 pb-12 pb-16",
    md: "md:pb-0 md:pb-1 md:pb-2 md:pb-3 md:pb-4 md:pb-6 md:pb-8 md:pb-12 md:pb-16",
    lg: "lg:pb-0 lg:pb-1 lg:pb-2 lg:pb-3 lg:pb-4 lg:pb-6 lg:pb-8 lg:pb-12 lg:pb-16",
  },
  padL: {
    base: "pl-0 pl-1 pl-2 pl-3 pl-4 pl-6 pl-8 pl-12 pl-16",
    md: "md:pl-0 md:pl-1 md:pl-2 md:pl-3 md:pl-4 md:pl-6 md:pl-8 md:pl-12 md:pl-16",
    lg: "lg:pl-0 lg:pl-1 lg:pl-2 lg:pl-3 lg:pl-4 lg:pl-6 lg:pl-8 lg:pl-12 lg:pl-16",
  },
  padR: {
    base: "pr-0 pr-1 pr-2 pr-3 pr-4 pr-6 pr-8 pr-12 pr-16",
    md: "md:pr-0 md:pr-1 md:pr-2 md:pr-3 md:pr-4 md:pr-6 md:pr-8 md:pr-12 md:pr-16",
    lg: "lg:pr-0 lg:pr-1 lg:pr-2 lg:pr-3 lg:pr-4 lg:pr-6 lg:pr-8 lg:pr-12 lg:pr-16",
  },
} as const;

export type PadStep = (typeof STEPS)[number];
export type PadValue = PadStep | { base?: PadStep; md?: PadStep; lg?: PadStep };
type Side = keyof typeof CLASSES;

export type PadProps = {
  /** 四方の内側の余白 */
  pad?: PadValue;
  /** 左右の内側の余白 */
  padX?: PadValue;
  /** 上下の内側の余白 */
  padY?: PadValue;
  /** 上の内側の余白 */
  padT?: PadValue;
  /** 下の内側の余白 */
  padB?: PadValue;
  /** 左の内側の余白 */
  padL?: PadValue;
  /** 右の内側の余白 */
  padR?: PadValue;
};

const SIDES = Object.keys(CLASSES) as Side[];

function classesOf(side: Side, value: PadValue): string[] {
  const byBp = typeof value === "string" ? { base: value } : value;
  return (["base", "md", "lg"] as const)
    .filter((bp) => byBp[bp])
    .map((bp) => CLASSES[side][bp].split(" ")[STEPS.indexOf(byBp[bp]!)]);
}

/**
 * pad の props をクラスにする
 * @returns className はクラスの並び、rest は pad 以外の props
 */
export function resolvePad<P extends PadProps>(
  props: P,
): { className: string; rest: Omit<P, keyof PadProps> } {
  const rest: Record<string, unknown> = { ...props };
  const classes: string[] = [];
  for (const side of SIDES) {
    const value = rest[side] as PadValue | undefined;
    delete rest[side];
    if (value) classes.push(...classesOf(side, value));
  }
  return {
    className: classes.join(" "),
    rest: rest as Omit<P, keyof PadProps>,
  };
}

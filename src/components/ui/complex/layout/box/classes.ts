import {
  BPIM_COLORS,
  PALETTE_COLORS,
  PLAIN_COLORS,
  PROPS,
  STATES,
  type Breakpoint,
  type PropName,
  type PropSpec,
  type StateKey,
} from "@/components/ui/complex/layout/box/spec";

type Bracket = `[${string}]`;
type ColorName =
  | (typeof BPIM_COLORS)[number]
  | (typeof PALETTE_COLORS)[number]
  | (typeof PLAIN_COLORS)[number];
export type ColorValue =
  | ColorName
  | `${ColorName | Bracket}/${number | Bracket}`
  | Bracket;
type Fraction = `${number}/${number}`;
export type SpaceValue =
  | number
  | Fraction
  | `-${Fraction}`
  | "px"
  | "-px"
  | Bracket
  | `(--${string})`;

type ValueOf<S> = S extends { kind: "flag" }
  ? boolean
  : S extends { kind: "color" }
    ? ColorValue
    : S extends { kind: "space"; values: readonly (infer W)[] }
      ? SpaceValue | W
      : S extends {
            kind: "keyword";
            values: readonly (infer W)[];
            bare: infer B;
          }
        ? W | Bracket | (B extends true ? true : never)
        : S extends { kind: "number"; values: readonly (infer W)[] }
          ? W | number | Bracket
          : never;

/** 画面幅（sm〜2xl）、コンテナの幅（@3xl・@lg/名前）、max-[380px] 等の幅ごとの値 */
export type Responsive<T> =
  | T
  | ({ base?: T } & { [B in Breakpoint | `@${string}` | `max-${string}`]?: T });
export type StyleValues = { [K in PropName]?: ValueOf<(typeof PROPS)[K]> };
export type StyleProps = {
  [K in PropName]?: Responsive<ValueOf<(typeof PROPS)[K]>>;
} & {
  [S in StateKey]?: StyleValues;
};

const STATE_KEYS = Object.keys(STATES) as StateKey[];
export const STYLE_KEYS: ReadonlySet<string> = new Set<string>([
  ...Object.keys(PROPS),
  ...STATE_KEYS,
]);

/**
 * 1 つの prop・値・variant から作るクラス。値を使わないとき（undefined・false）は null
 * @param variant "" は base、"md" や "hover" 等は Tailwind の variant
 */
export function classFor(
  name: PropName,
  value: unknown,
  variant: string,
): string | null {
  if (value === undefined || value === null || value === false) return null;
  const spec: PropSpec = PROPS[name];
  const v = variant ? `${variant}:` : "";
  if (spec.kind === "flag") return `${v}${spec.className}`;
  if (value === true)
    return spec.kind === "keyword" && spec.bare ? `${v}${spec.prefix}` : null;
  const s = String(value);
  const neg = s.startsWith("-");
  const abs = neg ? s.slice(1) : s;
  return `${v}${neg ? "-" : ""}${spec.prefix ? `${spec.prefix}${spec.sep ?? "-"}${abs}` : abs}`;
}

/**
 * style props をクラスにする。style props 以外は rest に残す
 * @returns className はクラスの並び、rest は style props 以外の props
 */
export function resolveStyleProps<P extends Record<string, unknown>>(
  props: P,
): { className: string; rest: Omit<P, keyof StyleProps> } {
  const classes: string[] = [];
  const rest: Record<string, unknown> = {};
  const push = (name: PropName, value: unknown, variant: string) => {
    const c = classFor(name, value, variant);
    if (c) classes.push(c);
  };
  for (const key in props) {
    const value = props[key];
    if (!STYLE_KEYS.has(key)) {
      rest[key] = value;
      continue;
    }
    if (key.startsWith("_")) {
      const values = (value ?? {}) as Record<string, unknown>;
      for (const name in values)
        push(name as PropName, values[name], STATES[key as StateKey]);
      continue;
    }
    if (value !== null && typeof value === "object") {
      for (const [bp, v] of Object.entries(value))
        push(key as PropName, v, bp === "base" ? "" : bp);
    } else push(key as PropName, value, "");
  }
  return {
    className: classes.join(" "),
    rest: rest as Omit<P, keyof StyleProps>,
  };
}

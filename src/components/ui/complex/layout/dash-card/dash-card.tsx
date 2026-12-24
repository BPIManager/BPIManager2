import type { HTMLAttributes, ReactNode, Ref } from "react";
import { cn } from "@/lib/utils";

const PADDING = {
  none: "p-0",
  sm: "p-3",
  md: "p-4",
  default: "p-4 sm:p-5",
  lg: "p-4 md:p-6",
  xl: "p-6 md:p-8",
} as const;

const VARIANT = {
  default: "border border-transparent bg-bpim-surface",
  /** 画面の主役。テーマの色で塗り、中の文字は背景色で描く */
  poster: "border border-transparent bg-bpim-primary on-primary",
  /** 追加・作成を促す空の枠 */
  dashed:
    "border-2 border-dashed border-bpim-primary/30 bg-bpim-primary/5 transition-colors hover:border-bpim-primary/50",
  /** 注意を促すカード */
  warning: "border border-bpim-warning/40 bg-bpim-warning/5",
} as const;

/** カードの種類の色。中の主色（大きな数字・グラフ）がこの色になる */
export const HUE = {
  /** 総合BPIとその推移。テーマの色のまま */
  growth: "",
  /** 更新・打鍵 */
  activity: "hue-activity",
  /** DJ RANK */
  rank: "hue-rank",
  /** BPI の帯・BPM 帯 */
  bpi: "hue-bpi",
  /** バージョン・過去の自分 */
  version: "hue-version",
  rival: "hue-rival",
  radar: "hue-radar",
  goal: "hue-goal",
  arena: "hue-arena",
} as const;

export type CardHue = keyof typeof HUE;

const GAP = {
  1: "flex flex-col gap-1",
  2: "flex flex-col gap-2",
  3: "flex flex-col gap-3",
  4: "flex flex-col gap-4",
  6: "flex flex-col gap-6",
  8: "flex flex-col gap-8",
} as const;

export interface DashCardProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
  ref?: Ref<HTMLElement>;
  /** 見出しを持つまとまりは section にする */
  as?: "div" | "section";
  /** 内側の余白。既定・lg・xl は画面幅で広がる */
  padding?: keyof typeof PADDING;
  variant?: keyof typeof VARIANT;
  /** カードの種類の色 */
  hue?: CardHue;
  /** 中身を縦に積むときの間隔 */
  gap?: keyof typeof GAP;
  /** 選んでいる状態（標準の選択中の枠） */
  selected?: boolean;
  /** 新しい条件の値を待つ間、前の値を薄く見せる */
  stale?: boolean;
  /** 読み込み中に点滅させる */
  pulse?: boolean;
  /** カード全体を押せるとき */
  interactive?: boolean;
  className?: string;
}

/**
 * ページ直下に置く最上位のカード。中にカードを重ねず、内側のまとまりは tint・区切り線・余白で分ける。
 * 余白は padding で選ぶ
 */
export default function DashCard({
  children,
  as: Tag = "div",
  padding = "default",
  variant = "default",
  hue,
  gap,
  selected,
  stale,
  pulse,
  interactive,
  className,
  ref,
  ...rest
}: DashCardProps) {
  return (
    <Tag
      // div と section のどちらでも同じ ref を受ける
      ref={ref as Ref<HTMLDivElement>}
      aria-busy={stale || undefined}
      className={cn(
        "w-full rounded-xl",
        VARIANT[variant],
        PADDING[padding],
        hue && HUE[hue],
        gap !== undefined && GAP[gap],
        selected &&
          "border-bpim-primary bg-bpim-primary/5 shadow-sm shadow-bpim-primary/20",
        stale !== undefined && "transition-opacity duration-200",
        stale && "opacity-60",
        pulse && "animate-pulse",
        interactive &&
          "cursor-pointer transition-colors hover:border-bpim-primary/40",
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
}

import { cn } from "@/lib/utils";

/** クリアランプの色。ゲーム内のランプ色に合わせるため、一部は bpim-* でなくパレット色を使う */
const LAMP_COLORS: Record<string, string> = {
  FAILED: "bg-bpim-subtle",
  "ASSIST CLEAR": "bg-purple-500",
  "EASY CLEAR": "bg-green-500",
  CLEAR: "bg-bpim-primary",
  "HARD CLEAR": "bg-bpim-danger",
  "EX HARD CLEAR": "bg-yellow-500",
  "FULLCOMBO CLEAR": "bg-linear-to-b from-white to-yellow-400",
};

/** ランプが無い・未プレイのときの色 */
const NO_LAMP = "bg-bpim-overlay";

const ACCENTS = {
  /** ランプの代わりに、もうすぐ抜かれる等の注意を示す */
  warning: "bg-bpim-warning",
} as const;

const PLACEMENTS = {
  /** 行の左端に沿う太い線（親は position: relative） */
  left: "absolute inset-y-0 left-0 z-10 w-1",
  /** 列の右端・左端に沿う細い線 */
  edgeLeft: "absolute inset-y-0 left-0 w-0.75",
  edgeRight: "absolute inset-y-0 right-0 w-0.75",
  /** 文字の横に置く短い線 */
  inline: "block h-2.5 w-0.75 shrink-0 rounded-full",
} as const;

export const lampColorClass = (clearState: string | null | undefined) =>
  (clearState && LAMP_COLORS[clearState]) || NO_LAMP;

interface LampBarProps {
  clearState?: string | null;
  /** ランプの代わりに塗る色 */
  accent?: keyof typeof ACCENTS;
  placement?: keyof typeof PLACEMENTS;
}

/** クリアランプの色の線。曲の行の端に置く */
export default function LampBar({
  clearState,
  accent,
  placement = "left",
}: LampBarProps) {
  return (
    <span
      aria-hidden
      className={cn(
        PLACEMENTS[placement],
        accent ? ACCENTS[accent] : lampColorClass(clearState),
      )}
    />
  );
}

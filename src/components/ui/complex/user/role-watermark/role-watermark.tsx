import type { ComponentType } from "react";
import { cn } from "@/lib/utils";

const SIZE = {
  /** 一覧のカードの右下 */
  md: "right-2 bottom-2 h-16 w-16 opacity-[0.07]",
  /** プロフィールの右下に、はみ出させて傾けて置く */
  lg: "-right-4 -bottom-4 h-28 w-28 -rotate-15 opacity-[0.08]",
  /** カードの右上に、はみ出させてごく薄く置く */
  corner: "-top-4 -right-4 h-24 w-24 opacity-[0.03]",
  /** 小さなアイコンを右上に傾けて添える（鍵のかかった欄等） */
  tilted: "-top-2 -right-2 h-6 w-6 rotate-12",
} as const;

export interface RoleWatermarkProps {
  icon: ComponentType<{ className?: string }>;
  /** ロールの色（ROLE_THEME の text） */
  color?: string;
  size?: keyof typeof SIZE;
}

/** ロールのアイコンを、カードの右下に薄く敷く。親は relative・overflow-hidden にする */
export default function RoleWatermark({
  icon: Icon,
  color,
  size = "md",
}: RoleWatermarkProps) {
  return (
    <Icon
      aria-hidden
      className={cn("pointer-events-none absolute", SIZE[size], color)}
    />
  );
}

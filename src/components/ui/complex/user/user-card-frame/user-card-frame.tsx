import type { ComponentType, ReactNode } from "react";
import { cn } from "@/lib/utils";

/** ロールごとの枠と塗り。ロールの色はバッジと揃えた固定色 */
const ROLE_STYLE: Record<string, string> = {
  coffee: "border-amber-400/40 bg-amber-400/5 hover:border-amber-400/60",
  saba: "border-cyan-400/40 bg-cyan-400/5 hover:border-cyan-400/60",
  iidx: "border-violet-400/50 bg-violet-500/10 hover:border-violet-400/70",
  developer:
    "border-emerald-400/40 bg-emerald-400/5 hover:border-emerald-400/60",
  pro: "border-yellow-400/40 bg-yellow-400/5 hover:border-yellow-400/60",
};

export interface UserCardFrameProps {
  onClick: () => void;
  /** 左端の帯の色（総合BPIの段の色） */
  stripeColor: string;
  /** ロールのキー（coffee・iidx 等）。ロールの枠と塗りにする */
  role?: string | null;
  /** 右下に薄く敷くロールのアイコン */
  roleIcon?: { icon: ComponentType<{ className?: string }>; color: string };
  children: ReactNode;
}

/** ユーザー・ライバル一覧の 1 枚。左に BPI の色の帯、ロール持ちはロールの色で縁取る */
export default function UserCardFrame({
  onClick,
  stripeColor,
  role,
  roleIcon,
  children,
}: UserCardFrameProps) {
  const Icon = roleIcon?.icon;
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group relative flex w-full items-stretch justify-between gap-3 overflow-hidden rounded-2xl border bg-bpim-bg/80 p-3 text-left transition-[background-color,border-color,translate] duration-300 hover:-translate-y-1 hover:bg-bpim-surface-2/90 focus-visible:outline-2 focus-visible:outline-bpim-primary md:gap-6 md:p-4",
        (role && ROLE_STYLE[role]) || "border-bpim-border",
      )}
    >
      <span
        aria-hidden
        className="absolute inset-y-0 left-0 w-1 opacity-80"
        style={{ backgroundColor: stripeColor }}
      />
      {Icon && (
        <Icon
          className={cn(
            "pointer-events-none absolute right-2 bottom-2 h-16 w-16 opacity-[0.07]",
            roleIcon.color,
          )}
        />
      )}
      {children}
    </button>
  );
}

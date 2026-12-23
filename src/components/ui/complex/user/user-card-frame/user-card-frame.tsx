import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { roleThemeOf } from "@/constants/theme/roles";
import RoleWatermark from "@/components/ui/complex/user/role-watermark/role-watermark";

export interface UserCardFrameProps {
  onClick: () => void;
  /** カード全体のボタンの読み上げ名（ユーザー名等） */
  label?: string;
  /** 左端の帯の色（総合BPIの段の色） */
  stripeColor: string;
  /** ロールのキー（coffee・iidx 等）。枠と塗りをロールの色にし、右下にアイコンを薄く敷く */
  role?: string | null;
  children: ReactNode;
}

/** ユーザー・ライバル一覧の 1 枚。左に BPI の色の帯、ロール持ちはロールの色で縁取る */
export default function UserCardFrame({
  onClick,
  label,
  stripeColor,
  role,
  children,
}: UserCardFrameProps) {
  const theme = roleThemeOf(role);
  return (
    <div
      className={cn(
        "group relative w-full overflow-hidden rounded-2xl border bg-bpim-bg/80 p-3 text-left transition-[background-color,border-color,translate] duration-300 hover:-translate-y-1 hover:bg-bpim-surface-2/90 md:p-4",
        theme?.card ?? "border-bpim-border",
      )}
    >
      <button
        type="button"
        onClick={onClick}
        aria-label={label}
        className="absolute inset-0 rounded-2xl focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-bpim-primary"
      />
      <span
        aria-hidden
        className="absolute inset-y-0 left-0 w-1 opacity-80"
        style={{ backgroundColor: stripeColor }}
      />
      {theme && <RoleWatermark icon={theme.icon} color={theme.text} />}
      {/* 背面のボタンがカード全体のクリックを受ける。中身の操作部品（ロールのバッジ等）だけクリックを受ける */}
      <div className="pointer-events-none relative flex items-stretch justify-between gap-3 md:gap-6 [&_button]:pointer-events-auto">
        {children}
      </div>
    </div>
  );
}

/** 読み込み中の 1 枚。UserCardFrame と同じ形・余白で、中身にスケルトンを置く */
export function UserCardFrameSkeleton({ children }: { children: ReactNode }) {
  return (
    <div className="flex w-full items-stretch justify-between gap-3 rounded-2xl border border-bpim-border bg-bpim-bg/40 p-3 md:gap-6 md:p-4">
      {children}
    </div>
  );
}

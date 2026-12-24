import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { roleThemeOf } from "@/constants/theme/roles";
import {
  HUE,
  type CardHue,
} from "@/components/ui/complex/layout/dash-card/dash-card";
import RoleWatermark from "@/components/ui/complex/user/role-watermark/role-watermark";

export interface UserCardFrameProps {
  onClick: () => void;
  /** カード全体のボタンの読み上げ名（ユーザー名等） */
  label?: string;
  /** 左端の帯の色（総合BPIの段の色） */
  stripeColor: string;
  /** ロールのキー（coffee・iidx 等）。枠と塗りをロールの色にし、右下にアイコンを薄く敷く */
  role?: string | null;
  /** カードの種類の色 */
  hue?: CardHue;
  children: ReactNode;
}

/** ユーザー・ライバル一覧の 1 枚。左に BPI の色の帯、ロール持ちはロールの色で縁取る */
export default function UserCardFrame({
  onClick,
  label,
  stripeColor,
  role,
  hue,
  children,
}: UserCardFrameProps) {
  const theme = roleThemeOf(role);
  return (
    <div
      className={cn(
        "group relative w-full overflow-hidden rounded-xl border bg-bpim-surface p-4 text-left transition-colors hover:bg-bpim-surface-2",
        theme?.card ?? "border-transparent",
        hue && HUE[hue],
      )}
    >
      <button
        type="button"
        onClick={onClick}
        aria-label={label}
        className="absolute inset-0 rounded-xl focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-bpim-primary"
      />
      <span
        aria-hidden
        className="absolute inset-y-0 left-0 w-1 opacity-80"
        style={{ backgroundColor: stripeColor }}
      />
      {theme && <RoleWatermark icon={theme.icon} color={theme.text} />}
      {/* 背面のボタンがカード全体のクリックを受ける。中身の操作部品（ロールのバッジ等）だけクリックを受ける */}
      <div className="pointer-events-none relative flex flex-col gap-3 [&_button]:pointer-events-auto">
        {children}
      </div>
    </div>
  );
}

/** 読み込み中の 1 枚。UserCardFrame と同じ形・余白で、中身にスケルトンを置く */
export function UserCardFrameSkeleton({ children }: { children: ReactNode }) {
  return (
    <div className="flex w-full flex-col gap-3 rounded-xl bg-bpim-surface p-4">
      {children}
    </div>
  );
}

import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";
import UserAvatar from "@/components/ui/complex/user/user-avatar/user-avatar";

export interface UserRankRowProps {
  rank: number;
  /** 非公開の人では出さない */
  name: string;
  src?: string | null;
  /** 非公開の人。名前・顔を伏せ、押せなくする */
  locked?: boolean;
  /** 自分の行。主色で塗り、押せなくする */
  self?: boolean;
  /** 名前の下に添えるもの（アリーナのクラス・IIDX ID 等） */
  sub?: ReactNode;
  /** 右に並べる値 */
  children?: ReactNode;
  /** 行の詰め具合。compact は顔を小さくする */
  density?: "default" | "compact";
  onClick?: () => void;
  /** 仮想リストが行に渡す位置 */
  style?: CSSProperties;
  /** 非公開の人の名前の代わり */
  lockedLabel?: string;
}

/** ランキングの 1 人分の行（順位・顔・名前・右の値） */
export default function UserRankRow({
  rank,
  name,
  src,
  locked = false,
  self = false,
  sub,
  children,
  density = "default",
  onClick,
  style,
  lockedLabel = "非公開ユーザー",
}: UserRankRowProps) {
  const compact = density === "compact";
  const clickable = !!onClick && !locked && !self;
  const body = (
    <span
      className={cn(
        "flex w-full items-center rounded-lg border px-3 py-2 text-left transition-colors",
        compact ? "gap-2" : "gap-3",
        self
          ? "border-bpim-primary/30 bg-bpim-primary/10"
          : "border-bpim-border bg-bpim-surface-2/60",
        clickable && "hover:bg-bpim-overlay/50",
        locked && "opacity-50",
      )}
    >
      <span
        className={cn(
          "shrink-0 text-right text-xs font-bold text-bpim-muted tabular-nums",
          compact ? "w-7" : "w-8",
        )}
      >
        #{rank}
      </span>
      <UserAvatar
        name={name}
        src={src}
        size={compact ? 7 : 8}
        locked={locked}
        lazy
      />
      <span className="flex min-w-0 flex-1 flex-col items-start">
        <span
          className={cn(
            "block w-full truncate text-xs font-bold",
            self ? "text-bpim-primary" : "text-bpim-text",
          )}
        >
          {locked ? lockedLabel : name}
        </span>
        {!locked && sub}
      </span>
      {children}
    </span>
  );
  if (!clickable) {
    return (
      <div style={style} className="w-full">
        {body}
      </div>
    );
  }
  return (
    <button
      type="button"
      style={style}
      onClick={onClick}
      className="block w-full rounded-lg text-left focus-visible:outline-2 focus-visible:outline-bpim-primary"
    >
      {body}
    </button>
  );
}

/** 右に並べる値の 1 つ（小さな見出しと数値の札） */
export function RankValue({
  label,
  tone = "default",
  children,
}: {
  label?: string;
  tone?: "default" | "primary" | "warning";
  children: ReactNode;
}) {
  return (
    <span className="flex shrink-0 flex-col items-center gap-0.5">
      {label && <span className="text-2xs text-bpim-muted">{label}</span>}
      <span
        className={cn(
          "inline-flex min-w-11 items-center justify-center rounded-lg px-2 py-0.5 text-xs font-bold tabular-nums",
          tone === "primary" &&
            "border border-bpim-primary/30 bg-bpim-primary/10 text-bpim-primary",
          tone === "warning" &&
            "border border-bpim-warning/30 bg-bpim-warning/10 text-bpim-warning",
          tone === "default" && "text-bpim-text",
        )}
      >
        {children}
      </span>
    </span>
  );
}

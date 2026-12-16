import type { ComponentType, ReactNode } from "react";
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { cn } from "@/lib/utils";

export type NoticeTone = "info" | "primary" | "success" | "warning" | "danger";

export interface NoticeProps {
  tone?: NoticeTone;
  /** 1 行目に太字で出す要点 */
  title?: ReactNode;
  children?: ReactNode;
  /** 既定は tone ごとのアイコン。null で出さない */
  icon?: ComponentType<{ className?: string }> | null;
  /** 右端に置く操作（ボタン等） */
  action?: ReactNode;
  className?: string;
}

const TONE = {
  info: {
    box: "border-bpim-info/30 bg-bpim-info/10",
    text: "text-bpim-info",
    icon: Info,
  },
  primary: {
    box: "border-bpim-primary/30 bg-bpim-primary/5",
    text: "text-bpim-primary",
    icon: Info,
  },
  success: {
    box: "border-bpim-success/40 bg-bpim-success/10",
    text: "text-bpim-success",
    icon: CheckCircle2,
  },
  warning: {
    box: "border-bpim-warning/30 bg-bpim-warning/10",
    text: "text-bpim-warning",
    icon: AlertTriangle,
  },
  danger: {
    box: "border-bpim-danger/40 bg-bpim-danger/10",
    text: "text-bpim-danger",
    icon: AlertCircle,
  },
} as const;

/**
 * 画面内に置く注意・情報の枠。色は tone で決め、本文は bpim-text で読みやすさを保つ。
 * 取得失敗の全面表示は FetchErrorState、データが無いときは EmptyState を使う。
 */
export default function Notice({
  tone = "info",
  title,
  children,
  icon,
  action,
  className,
}: NoticeProps) {
  const style = TONE[tone];
  const Icon = icon === undefined ? style.icon : icon;
  return (
    <div
      role={tone === "danger" ? "alert" : undefined}
      className={cn(
        "flex items-start gap-3 rounded-lg border p-4 text-xs leading-relaxed text-bpim-text",
        style.box,
        className,
      )}
    >
      {Icon && (
        <Icon
          className={cn("mt-0.5 h-4 w-4 shrink-0", style.text)}
          aria-hidden
        />
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        {title && (
          <p className={cn("text-sm font-bold", style.text)}>{title}</p>
        )}
        {children}
      </div>
      {action && <div className="shrink-0 self-center">{action}</div>}
    </div>
  );
}

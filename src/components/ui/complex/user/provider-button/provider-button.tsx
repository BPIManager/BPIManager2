import type { ButtonHTMLAttributes, ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const BRAND = {
  neutral:
    "border border-bpim-border bg-bpim-surface text-bpim-text hover:border-bpim-muted hover:bg-bpim-overlay",
  /** Google の白い面（ブランドの指定色） */
  google: "bg-white text-bpim-muted shadow-lg hover:brightness-95",
  /** LINE の緑（ブランドの指定色） */
  line: "border border-[#00B900]/30 bg-[#00B900]/5 text-bpim-success hover:border-[#00B900]/50 hover:bg-[#00B900]/10",
} as const;

const SIZE = {
  md: "h-12 px-4 [&_[data-slot=provider-icon]]:size-4",
  lg: "h-14 px-6 [&_[data-slot=provider-icon]]:size-5",
} as const;

export interface ProviderButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** プロバイダのロゴ・アイコン */
  icon: ReactNode;
  label: ReactNode;
  brand?: keyof typeof BRAND;
  size?: keyof typeof SIZE;
  /** row は左寄せで、触れると右端に矢印を出す。center は中央寄せ */
  layout?: "row" | "center";
}

/** ログイン・連携に使う外部アカウントのボタン */
export default function ProviderButton({
  icon,
  label,
  brand = "neutral",
  size = "md",
  layout = "center",
  className,
  type = "button",
  ...rest
}: ProviderButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "group relative flex w-full items-center rounded-xl text-sm font-bold transition-[background-color,border-color,filter,transform] duration-200 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bpim-primary active:scale-[0.98] motion-reduce:transition-none",
        BRAND[brand],
        SIZE[size],
        layout === "row"
          ? "justify-start gap-4 text-left"
          : "justify-center gap-2",
        className,
      )}
      {...rest}
    >
      <span
        data-slot="provider-icon"
        className="flex shrink-0 items-center justify-center [&>svg]:h-full [&>svg]:w-full"
        aria-hidden
      >
        {icon}
      </span>
      {layout === "row" ? <span className="flex-1">{label}</span> : label}
      {layout === "row" && (
        <ChevronRight
          className="h-4 w-4 text-bpim-muted opacity-0 transition-opacity group-hover:opacity-100 motion-reduce:transition-none"
          aria-hidden
        />
      )}
    </button>
  );
}

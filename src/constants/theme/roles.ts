import { Coffee, Fish, Sparkle, Code2, Trophy } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type RoleKey = "coffee" | "saba" | "iidx" | "developer" | "pro";

export interface RoleTheme {
  label: string;
  icon: LucideIcon;
  /** アイコン・見出しの文字 */
  text: string;
  /** 名前の横の札 */
  badge: string;
  /** ユーザー一覧のカード */
  card: string;
  /** 支援プランのカード */
  plan: string;
  /** 支援者一覧のロールごとの枠 */
  group: { border: string; tint: string; divider: string };
}

/** ロールごとの名前・アイコン・色。ロールの見た目はここだけに書く */
export const ROLE_THEME: Record<RoleKey, RoleTheme> = {
  coffee: {
    label: "Coffee",
    icon: Coffee,
    text: "text-amber-400",
    badge: "text-amber-400/70 bg-amber-400/10 border-amber-400/20 hover:bg-amber-400/15",
    card: "border-amber-400/40 bg-amber-400/5 hover:border-amber-400/60",
    plan: "border-amber-400/20 bg-amber-400/5",
    group: {
      border: "border-amber-400/30",
      tint: "bg-amber-400/10",
      divider: "border-amber-400/20",
    },
  },
  saba: {
    label: "Saba",
    icon: Fish,
    text: "text-cyan-400",
    badge: "text-cyan-400 bg-cyan-400/10 border-cyan-400/30 hover:bg-cyan-400/20",
    card: "border-cyan-400/40 bg-cyan-400/5 hover:border-cyan-400/60",
    plan: "border-cyan-400/20 bg-cyan-400/5",
    group: {
      border: "border-cyan-400/30",
      tint: "bg-cyan-400/10",
      divider: "border-cyan-400/20",
    },
  },
  iidx: {
    label: "Sparkle",
    icon: Sparkle,
    text: "text-violet-300",
    badge: "text-violet-300 bg-violet-500/20 border-violet-400/50 hover:bg-violet-500/30",
    card: "border-violet-400/50 bg-violet-500/10 hover:border-violet-400/70",
    plan: "border-violet-400/20 bg-violet-500/5",
    group: {
      border: "border-violet-400/40",
      tint: "bg-violet-500/10",
      divider: "border-violet-400/20",
    },
  },
  developer: {
    label: "Developer",
    icon: Code2,
    text: "text-emerald-400",
    badge: "text-emerald-400 bg-emerald-400/10 border-emerald-400/30 hover:bg-emerald-400/20",
    card: "border-emerald-400/40 bg-emerald-400/5 hover:border-emerald-400/60",
    plan: "border-emerald-400/20 bg-emerald-400/5",
    group: {
      border: "border-emerald-400/30",
      tint: "bg-emerald-400/10",
      divider: "border-emerald-400/20",
    },
  },
  pro: {
    label: "Pro",
    icon: Trophy,
    text: "text-yellow-400",
    badge: "text-yellow-400 bg-yellow-400/10 border-yellow-400/30 hover:bg-yellow-400/20",
    card: "border-yellow-400/40 bg-yellow-400/5 hover:border-yellow-400/60",
    plan: "border-yellow-400/20 bg-yellow-400/5",
    group: {
      border: "border-yellow-400/30",
      tint: "bg-yellow-400/10",
      divider: "border-yellow-400/20",
    },
  },
};

/** DB のロールから見た目を引く。未知のロールは null */
export const roleThemeOf = (role: string | null | undefined): RoleTheme | null =>
  role && Object.hasOwn(ROLE_THEME, role) ? ROLE_THEME[role as RoleKey] : null;

import { useState, type CSSProperties, type ReactNode } from "react";
import { Lock, Trophy as TrophyIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

type Metal = "bronze" | "silver" | "gold" | "platinum" | "master";

/** 段ごとの金属の色。メダルの色なので bpim-* トークンではなく色を直接持つ */
const METALS: Record<Metal, { face: string; ring: string; ink: string }> = {
  bronze: {
    face: "linear-gradient(145deg, #f0b27a, #a0522d 55%, #6e3b1e)",
    ring: "#8b4a22",
    ink: "#fff7ed",
  },
  silver: {
    face: "linear-gradient(145deg, #f8fafc, #a8b2bf 55%, #6b7684)",
    ring: "#7c8694",
    ink: "#0f172a",
  },
  gold: {
    face: "linear-gradient(145deg, #fff1a8, #e0a91b 55%, #9a6a05)",
    ring: "#b7860b",
    ink: "#422006",
  },
  platinum: {
    face: "linear-gradient(145deg, #ecfeff, #9fdbe8 50%, #5b8fa3)",
    ring: "#5b8fa3",
    ink: "#082f49",
  },
  master: {
    face: "conic-gradient(from 210deg, #f472b6, #facc15, #4ade80, #38bdf8, #a78bfa, #f472b6)",
    ring: "#7c3aed",
    ink: "#1e1b4b",
  },
};

/** 段（10〜100）から金属を選ぶ。10〜30 銅、40〜50 銀、60〜70 金、80〜90 白金、100 は虹 */
export const metalOf = (tier: number): Metal =>
  tier >= 100
    ? "master"
    : tier >= 80
      ? "platinum"
      : tier >= 60
        ? "gold"
        : tier >= 40
          ? "silver"
          : "bronze";

export interface TrophyProps {
  /** 部門の名前（総合 BPI・NOTES など） */
  label: string;
  /** 到達した段。null はまだ届いていない（鍵を出す） */
  tier: number | null;
  /** 段の下に添える補足（最高値・バージョンなど） */
  caption?: string;
  /** メダルに触れたとき（hover・フォーカス・タップ）に出す 1 行。達成日など */
  hint?: ReactNode;
  /** 棚に並ぶときの出方をずらす順番 */
  index?: number;
  className?: string;
}

/**
 * BPI 10 ごとの到達を示すメダル。表面を光が通り、並ぶときに少し弾んで出る（動きを減らす設定では止める）
 */
export default function Trophy({
  label,
  tier,
  caption,
  hint,
  index = 0,
  className,
}: TrophyProps) {
  const [open, setOpen] = useState(false);
  const metal = tier === null ? null : METALS[metalOf(tier)];
  const delay = { animationDelay: `${index * 70}ms` } as CSSProperties;
  const medal = (
    <div
      className={cn(
        "relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border-[3px] transition-transform duration-200 motion-safe:group-hover:-translate-y-0.5",
        metal
          ? "shadow-md"
          : "border-dashed border-bpim-border bg-bpim-overlay/40",
      )}
      style={
        metal
          ? {
              background: metal.face,
              borderColor: metal.ring,
              color: metal.ink,
            }
          : undefined
      }
    >
      {metal ? (
        <>
          <span className="relative font-mono text-xl font-black">{tier}</span>
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-linear-to-r from-transparent via-white/70 to-transparent motion-safe:animate-[trophyShine_4.2s_ease-in-out_infinite] motion-reduce:hidden"
            style={{ animationDelay: `${600 + index * 350}ms` }}
          />
        </>
      ) : (
        <Lock className="h-4 w-4 text-bpim-muted" aria-hidden />
      )}
    </div>
  );

  return (
    <div
      className={cn(
        "group flex flex-col items-center gap-1.5 motion-safe:animate-[trophyIn_0.5s_ease-out_both]",
        className,
      )}
      style={delay}
    >
      {hint ? (
        <TooltipProvider>
          <Tooltip open={open} onOpenChange={setOpen}>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                className="rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bpim-primary"
              >
                {medal}
              </button>
            </TooltipTrigger>
            <TooltipContent side="top" sideOffset={6}>
              {hint}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ) : (
        medal
      )}
      <span className="text-xs font-bold text-bpim-text">{label}</span>
      {caption && (
        <span className="font-mono text-2xs text-bpim-muted">{caption}</span>
      )}
    </div>
  );
}

export interface TrophyTitleProps {
  label: string;
  tier: number;
  className?: string;
}

/** 名前の横に出す称号。選んだトロフィーと同じ金属の色の小さな札 */
export function TrophyTitle({ label, tier, className }: TrophyTitleProps) {
  const metal = METALS[metalOf(tier)];
  return (
    <span
      className={cn(
        "relative inline-flex h-5 items-center gap-1 overflow-hidden rounded-md border px-1.5 text-2xs font-black",
        className,
      )}
      style={{
        background: metal.face,
        borderColor: metal.ring,
        color: metal.ink,
      }}
    >
      <TrophyIcon className="h-3 w-3" aria-hidden />
      <span>
        {label} <span className="font-mono">{tier}</span>
      </span>
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-linear-to-r from-transparent via-white/60 to-transparent motion-safe:animate-[trophyShine_4.2s_ease-in-out_infinite] motion-reduce:hidden"
      />
    </span>
  );
}

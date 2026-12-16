import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { DIFF_COLORS } from "@/constants/theme/difficultyColors";

const COLORS: Record<string, string> = {
  ...DIFF_COLORS,
  BEGINNER: "bg-green-800",
  NORMAL: "bg-blue-800",
};

const SHAPES = {
  tag: "h-3.5 px-1 text-2xs",
  label: "px-2 py-1 text-2xs",
  level: "h-4.5 w-8 justify-center text-xs",
} as const;

interface DifficultyChipProps {
  difficulty: string;
  shape?: keyof typeof SHAPES;
  children: ReactNode;
}

/** 難易度の色で塗った小さな札。中身は頭文字・難易度名・レベル等を渡す */
function DifficultyChip({
  difficulty,
  shape = "tag",
  children,
}: DifficultyChipProps) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-sm font-bold text-white",
        SHAPES[shape],
        COLORS[difficulty] ?? "bg-bpim-surface-2",
      )}
    >
      {children}
    </span>
  );
}

export default DifficultyChip;

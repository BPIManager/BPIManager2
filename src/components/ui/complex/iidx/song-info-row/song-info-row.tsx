import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";
import Box, { type BoxProps } from "@/components/ui/complex/layout/box/box";
import DifficultyChip from "@/components/ui/complex/iidx/difficulty-chip/difficulty-chip";

export type SongInfoRowProps<T extends ElementType = "button"> = Omit<
  BoxProps<T>,
  "title" | "children"
> & {
  title: string;
  /** 曲名の後ろに添えるアイコン（外部リンク等） */
  titleAddon?: ReactNode;
  difficulty: string;
  difficultyLevel: number;
  notes: number;
  bpm: string | number;
  /** 右に大きく出す数字。省略時はノーツ数 */
  figure?: { label: string; value: string | number };
  /** 3 行目（共通の要素・強い所・要素の札等） */
  footer?: ReactNode;
  /** 右端に置くもの */
  trailing?: ReactNode;
};

/** 曲の 1 行（曲名・難易度・BPM・右に大きな数字）。押せる面で、リンクにするときは as で渡す */
export default function SongInfoRow<T extends ElementType = "button">({
  title,
  titleAddon,
  difficulty,
  difficultyLevel,
  notes,
  bpm,
  figure = { label: "NOTES", value: notes },
  footer,
  trailing,
  className,
  ...props
}: SongInfoRowProps<T>) {
  return (
    <Box
      as="button"
      {...(props as BoxProps<T>)}
      className={cn(
        "flex w-full items-center gap-3 rounded-xl border border-transparent bg-bpim-surface px-3 py-2.5 text-left transition-colors hover:border-bpim-primary/40 focus-visible:outline-2 focus-visible:outline-bpim-primary",
        className,
      )}
    >
      <span className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="flex items-center gap-1.5 text-sm font-bold text-bpim-text">
          <span className="truncate">{title}</span>
          {titleAddon}
        </span>
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-bpim-muted tabular-nums">
          <span className="flex items-center gap-1.5">
            <DifficultyChip difficulty={difficulty} shape="level">
              {difficultyLevel}
            </DifficultyChip>
            {difficulty.charAt(0)}
          </span>
          {figure.value !== notes && <span>{notes} NOTES</span>}
          <span>{bpm} BPM</span>
        </span>
        {footer}
      </span>
      {trailing}
      <span className="flex shrink-0 flex-col items-end">
        <span className="text-2xs text-bpim-muted">{figure.label}</span>
        <span className="font-num text-lg leading-tight font-bold text-bpim-text">
          {figure.value}
        </span>
      </span>
    </Box>
  );
}

/** 行に添える主色の札（要素の名前等） */
export function SongInfoTag({ children }: { children: ReactNode }) {
  return (
    <span className="shrink-0 rounded-md bg-bpim-primary/10 px-1.5 py-0.5 text-xs font-bold text-bpim-primary">
      {children}
    </span>
  );
}

/** 3 行目の「見出し＋札の並び」 */
export function SongInfoLine({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
      <span className="text-bpim-muted">{label}</span>
      {children}
    </span>
  );
}

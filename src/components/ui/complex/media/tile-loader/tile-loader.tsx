import { cn } from "@/lib/utils";
import Box, { type BoxProps } from "@/components/ui/complex/layout/box/box";

/** 全体の一辺は xs 12px・sm 14px・md 16px・lg 20px・xl 29px */
const SIZE = {
  xs: { grid: "gap-0.5", tile: "size-1.25 rounded-[1px]" },
  sm: { grid: "gap-0.5", tile: "size-1.5 rounded-[1px]" },
  md: { grid: "gap-0.5", tile: "size-1.75 rounded-[1px]" },
  lg: { grid: "gap-0.5", tile: "size-2.25 rounded-[1px]" },
  xl: { grid: "gap-0.75", tile: "size-3.25 rounded-xs" },
} as const;

export type TileLoaderProps = Omit<
  BoxProps<"span">,
  "as" | "asChild" | "children" | "size"
> & {
  /** ボタンや文字の横は md 以下、領域やページの読み込みは xl */
  size?: keyof typeof SIZE;
  /** 読み上げ用の名前。横に文字があるときは省く（読み上げない） */
  label?: string;
};

/** 1 枚が 1 回めくれるミリ秒。4 枚は 1/4 ずつずらし、どれかが必ず動いているようにする */
const FLIP = 550;
/** めくれはじめの順（左上から時計回り） */
const ORDER = [0, 1, 3, 2];

/**
 * 4 枚のタイルが順に、休まずめくれ続ける読み込み中の印。色は文字色に従う。
 * 起動直後の重い処理の間も止まらないよう、CSS の transform だけで動かす
 */
export default function TileLoader({
  size = "md",
  label,
  className,
  ...props
}: TileLoaderProps) {
  return (
    <Box
      as="span"
      {...(label
        ? { role: "status", "aria-label": label }
        : { "aria-hidden": true })}
      {...(props as BoxProps<"span">)}
      className={cn(
        "inline-grid shrink-0 grid-cols-2",
        SIZE[size].grid,
        className,
      )}
    >
      {ORDER.map((order, i) => (
        <span
          key={i}
          data-tile
          className={cn(
            "animate-[bpimTile_0.55s_linear_infinite] bg-current motion-reduce:animate-pulse",
            SIZE[size].tile,
          )}
          style={{ animationDelay: `${(-order * FLIP) / 4}ms` }}
        />
      ))}
    </Box>
  );
}

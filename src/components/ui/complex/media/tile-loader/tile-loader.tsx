export interface TileLoaderProps {
  /** 読み上げ用の名前 */
  label: string;
}

/** めくれはじめの順（左上から時計回り） */
const ORDER = [0, 1, 3, 2];

/**
 * 4 枚のタイルが順にめくれる、読み込み中の印。
 * 起動直後の重い処理の間も止まらないよう、CSS の transform だけで動かす
 */
export default function TileLoader({ label }: TileLoaderProps) {
  return (
    <div role="status" aria-label={label} className="grid grid-cols-2 gap-0.75">
      {ORDER.map((order, i) => (
        <span
          key={i}
          data-tile
          className="size-3.25 animate-[bpimTile_1.1s_ease-in-out_infinite] rounded-xs bg-bpim-primary motion-reduce:animate-pulse"
          style={{ animationDelay: `${-order * 0.18}s` }}
        />
      ))}
    </div>
  );
}

import type { ComponentProps, ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

const TILE =
  "group flex min-w-0 flex-1 cursor-pointer flex-col items-center gap-1.5 rounded-xl outline-none xl:w-20 xl:flex-none";

interface FaceProps {
  icon: ReactNode;
  label: string;
}

function Face({ icon, label, outline }: FaceProps & { outline?: boolean }) {
  return (
    <>
      <span
        className={cn(
          "flex h-11 w-11 items-center justify-center rounded-full transition-[transform,background-color] duration-200 group-hover:bg-bpim-text/25 group-focus-visible:ring-2 group-focus-visible:ring-bpim-text motion-safe:group-active:scale-90 [&_svg]:h-4.5 [&_svg]:w-4.5",
          outline
            ? "border-2 border-dashed border-bpim-text/40"
            : "bg-bpim-overlay",
        )}
      >
        {icon}
      </span>
      <span className="text-xs font-bold whitespace-nowrap">{label}</span>
    </>
  );
}

export interface ShortcutTileProps extends FaceProps {
  href: string;
}

/** 丸いアイコンの下に名前を置く、ページへのショートカット */
export default function ShortcutTile({ href, ...face }: ShortcutTileProps) {
  return (
    <Link href={href} className={TILE}>
      <Face {...face} />
    </Link>
  );
}

export type ShortcutEditTileProps = FaceProps &
  Omit<ComponentProps<"button">, "children">;

/** ショートカットの並びの最後に置く、中身を選び直すボタン。行き先と見分けられるよう破線にする */
export function ShortcutEditTile({
  icon,
  label,
  ...props
}: ShortcutEditTileProps) {
  return (
    <button type="button" className={TILE} {...props}>
      <Face icon={icon} label={label} outline />
    </button>
  );
}

/** ShortcutTile を等間隔で 1 行に並べる */
export function ShortcutRow(props: ComponentProps<"nav">) {
  return (
    <nav className="flex w-full max-w-90 xl:w-auto xl:max-w-none" {...props} />
  );
}

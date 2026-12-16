import type { ReactNode } from "react";

/** SVG の中で、押した所の印を一度だけ明滅させる（globals.css の va-focus。動きを減らす設定では止まる） */
export default function FocusPulse({ children }: { children: ReactNode }) {
  return <g className="va-focus">{children}</g>;
}

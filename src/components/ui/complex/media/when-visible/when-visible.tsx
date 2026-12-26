import { useCallback, useState, type ReactNode } from "react";
import { whenVisible } from "@/lib/motion";

export interface WhenVisibleProps {
  children: ReactNode;
  /** 中身が出る前の高さ（px）。省くと親いっぱい */
  height?: number;
}

/** 画面に入ってから中身を作る入れ物。出たときに動くグラフ（recharts）を、見えるところで動かす */
export default function WhenVisible({ children, height }: WhenVisibleProps) {
  const [shown, setShown] = useState(false);
  const attach = useCallback(
    (el: HTMLDivElement | null) =>
      el ? whenVisible(el, () => setShown(true)) : undefined,
    [],
  );
  return (
    <div
      ref={attach}
      className="h-full w-full min-w-0"
      style={height === undefined ? undefined : { height }}
    >
      {shown && children}
    </div>
  );
}

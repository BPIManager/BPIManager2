import type { ReactNode } from "react";

/** 期間の選択肢を出せないとき（読み込み中・データなし）の一言 */
export const PanelMessage = ({
  tall,
  children,
}: {
  tall?: boolean;
  children: ReactNode;
}) => (
  <div className={`flex items-center justify-center ${tall ? "h-24" : "h-16"}`}>
    <span className="text-2xs" style={{ color: "rgba(255,255,255,0.25)" }}>
      {children}
    </span>
  </div>
);

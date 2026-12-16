import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface StickyActionBarProps {
  children: ReactNode;
  /** PageContainer の余白を打ち消して画面幅いっぱいに広げる。一覧の中で留めるときは false */
  bleed?: boolean;
  className?: string;
}

/**
 * ページ下端に留める操作の帯。PageContainer の左右・下の余白を打ち消して画面幅いっぱいに広げる。
 * スクロールするのは外側の領域なので fixed ではなく sticky で留める（左のメニューにかぶらない）
 */
export default function StickyActionBar({
  children,
  bleed = true,
  className,
}: StickyActionBarProps) {
  return (
    <div
      className={cn(
        "sticky bottom-0 z-30 border-t border-bpim-border bg-bpim-surface/95 px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur",
        bleed && "-mx-3 -mb-4 md:-mx-8 md:px-8 lg:-mx-16 lg:px-16",
        className,
      )}
    >
      {children}
    </div>
  );
}

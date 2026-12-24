import type { ReactNode, Ref } from "react";
import { cn } from "@/lib/utils";
import { BpimLogo } from "@/components/ui/bpim-logo";

export interface AppShellProps {
  /** PC で左に置くサイドバーの中身 */
  sidebar: ReactNode;
  /** true なら開いた幅の分だけ本文を右へ寄せる。false なら開いても本文の上に重ねる */
  sidebarPinned: boolean;
  /** サイドバーが開いているか。幅はこの値だけで決め、中身の表示と必ず揃える */
  sidebarOpen: boolean;
  sidebarRef?: Ref<HTMLDivElement>;
  header: ReactNode;
  children: ReactNode;
}

/**
 * アプリ全体の枠。PC は左のサイドバー＋上のヘッダー、スマホはヘッダーだけ（メニューはヘッダーから開く）。
 */
export default function AppShell({
  sidebar,
  sidebarPinned,
  sidebarOpen,
  sidebarRef,
  header,
  children,
}: AppShellProps) {
  return (
    <div className="flex h-svh w-full overflow-hidden">
      <aside
        className={cn(
          "relative hidden shrink-0 md:block",
          sidebarPinned ? "w-70" : "w-14",
        )}
      >
        <div
          ref={sidebarRef}
          className={cn(
            "**:[scrollbar-width:none] absolute top-0 left-0 z-1000 flex h-full flex-col overflow-hidden border-r border-bpim-border bg-bpim-surface transition-[width] duration-200 ease-in-out motion-reduce:transition-none",
            sidebarOpen ? "w-70" : "w-14",
            sidebarOpen && !sidebarPinned && "shadow-xl",
          )}
        >
          {sidebar}
        </div>
      </aside>
      <div className="flex flex-1 flex-col overflow-hidden">
        {header}
        {/* relative が無いと、中の sr-only がこの領域の外へ伸びてページ自体もスクロールする */}
        <div className="relative flex-1 overflow-y-auto outline-none">
          <div className="mx-auto w-full max-w-full">{children}</div>
        </div>
      </div>
    </div>
  );
}

export interface AppHeaderProps {
  /** スマホでメニューを開くボタン（左端） */
  menu?: ReactNode;
  /** 右端に置く通知・ユーザーメニュー等 */
  actions?: ReactNode;
}

/** アプリ上部のヘッダー。ロゴを固定で持つ */
export function AppHeader({ menu, actions }: AppHeaderProps) {
  return (
    <header
      data-slot="app-header"
      className="flex h-16 shrink-0 items-center justify-between border-b border-bpim-border bg-bpim-surface px-4"
    >
      <div className="flex items-center gap-4">
        {menu}
        <div className="flex items-center gap-2">
          <BpimLogo size={32} />
          <span className="text-xl font-bold text-bpim-text">BPIM2</span>
        </div>
      </div>
      <div className="flex items-center gap-2">{actions}</div>
    </header>
  );
}

/** ページ全体を読み込んでいる間の表示 */
export function PageLoading() {
  return (
    <div
      className="flex h-[90vh] items-center justify-center"
      role="status"
      aria-label="読み込み中"
    >
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-bpim-border border-t-bpim-primary motion-reduce:animate-none" />
    </div>
  );
}

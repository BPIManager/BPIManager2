/** BPIM2-Flutter の lib/screens/home_screen.dart がページに用意するもの */
declare global {
  interface Window {
    bpimApp?: { backgroundImport?: boolean };
    flutter_inappwebview?: {
      callHandler: (name: string, ...args: unknown[]) => Promise<unknown>;
    };
  }
}

/** アプリが取得の状況を知らせるイベントの名前。受け取ったら preventDefault で伝える */
export const APP_IMPORT_EVENT = "bpim:import";

export type AppImportEvent =
  | { type: "connecting" }
  | { type: "progress"; level: string; page: number; songs: number }
  | { type: "done"; csv: string }
  | { type: "cancel" }
  | {
      type: "error";
      reason: "network" | "timeout" | "empty" | "scraper" | "login";
    };

/** BPIM2-Flutter の中で開いているか */
export const isNativeApp = () =>
  !!(window.bpimApp ?? window.flutter_inappwebview);

/**
 * 画面を開いたままの取得を、アプリに頼む。状況は APP_IMPORT_EVENT で届く。
 *
 * @returns アプリがこの機能を持たなければ false
 */
export const startAppImport = (): boolean => {
  if (!window.bpimApp?.backgroundImport || !window.flutter_inappwebview)
    return false;
  void window.flutter_inappwebview.callHandler("startImport");
  return true;
};

/** BPIM2-Flutter の lib/screens/home_screen.dart がページに用意するもの */
declare global {
  interface Window {
    bpimApp?: { backgroundImport?: boolean; googleSignIn?: boolean };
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

/** 画面を開いたままの取得ができるアプリの中か */
export const canImportInApp = () =>
  !!window.bpimApp?.backgroundImport && !!window.flutter_inappwebview;

/**
 * 画面を開いたままの取得を、アプリに頼む。状況は APP_IMPORT_EVENT で届く。
 *
 * @returns アプリがこの機能を持たなければ false
 */
export const startAppImport = (): boolean => {
  if (!canImportInApp()) return false;
  void window.flutter_inappwebview?.callHandler("startImport");
  return true;
};

/** スコアが更新されたのを見届けたと、アプリに伝える。アプリは評価をお願いする時期を決めるのに使う */
export const notifyAppScoresUpdated = () => {
  void window.flutter_inappwebview
    ?.callHandler("scoresUpdated")
    .catch(() => {});
};

type AppGoogleResult =
  { status: "ok"; idToken: string } | { status: "canceled" | "unavailable" };

/**
 * 端末の Google アカウントを選んでもらう。選ばずに閉じたら、小窓を閉じたときと同じ code で reject する。
 *
 * @returns ID トークン。アプリの外や、アプリ側で使えないときは null
 */
export const requestAppGoogleIdToken = async (): Promise<string | null> => {
  if (!window.bpimApp?.googleSignIn || !window.flutter_inappwebview)
    return null;
  const result = (await window.flutter_inappwebview
    .callHandler("googleSignIn")
    .catch(() => null)) as AppGoogleResult | null;
  if (result?.status === "canceled")
    throw Object.assign(new Error("canceled"), {
      code: "auth/popup-closed-by-user",
    });
  return result?.status === "ok" ? result.idToken : null;
};

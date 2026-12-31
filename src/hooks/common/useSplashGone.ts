import { useSyncExternalStore } from "react";
import { SPLASH_OPEN_EVENT } from "@/lib/motion";

const isGone = () => document.documentElement.dataset.splash === undefined;
const subscribe = (onChange: () => void) => {
  window.addEventListener(SPLASH_OPEN_EVENT, onChange);
  return () => window.removeEventListener(SPLASH_OPEN_EVENT, onChange);
};

/** サイトを開いたときの読み込み画面が開いて、中の画面が見えているか。サーバー描画では false */
export const useSplashGone = () =>
  useSyncExternalStore(subscribe, isGone, () => false);

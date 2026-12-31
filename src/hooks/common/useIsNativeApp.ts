import { useSyncExternalStore } from "react";
import { isNativeApp } from "@/utils/common/nativeApp";

/** flutter_inappwebview がページの読み込み後に差し込まれたときに届く */
const READY_EVENT = "flutterInAppWebViewPlatformReady";

const subscribe = (onChange: () => void) => {
  window.addEventListener(READY_EVENT, onChange);
  return () => window.removeEventListener(READY_EVENT, onChange);
};

/** BPIM2-Flutter の中で開いているか。サーバー描画と初回の水和では false */
export const useIsNativeApp = () =>
  useSyncExternalStore(subscribe, isNativeApp, () => false);

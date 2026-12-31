import { useCallback, useState, useSyncExternalStore } from "react";
import { useUser } from "@/contexts/users/UserContext";
import { SPLASH_OPEN_EVENT } from "@/lib/motion";
import { canImportInApp } from "@/utils/common/nativeApp";
import { safeGetItem, safeSetItem } from "@/utils/common/safeStorage";

const STORAGE_KEY = "bpim2_dashboard_pull_guide";

const isNeeded = () => canImportInApp() && safeGetItem(STORAGE_KEY) === null;
/** 読み込み画面に覆われている間は出さない */
const isReady = () =>
  document.documentElement.dataset.splash === undefined && isNeeded();
const subscribe = (onChange: () => void) => {
  window.addEventListener(SPLASH_OPEN_EVENT, onChange);
  return () => window.removeEventListener(SPLASH_OPEN_EVENT, onChange);
};

/** 引っ張って更新する手順を出すか。裏側で取得できるアプリで、一度閉じるまで出す */
export function usePullGuide() {
  // プロフィールを登録するまでは、その入力の面が先に出る
  const { user } = useUser();
  const isReadyNow = useSyncExternalStore(subscribe, isReady, () => false);
  const [isClosed, setIsClosed] = useState(false);

  const close = useCallback(() => {
    if (isNeeded()) safeSetItem(STORAGE_KEY, "1");
    setIsClosed(true);
  }, []);

  return { isOpen: isReadyNow && !!user && !isClosed, close };
}

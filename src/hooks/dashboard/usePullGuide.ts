import { useCallback, useState } from "react";
import { useUser } from "@/contexts/users/UserContext";
import { useSplashGone } from "@/hooks/common/useSplashGone";
import { canImportInApp } from "@/utils/common/nativeApp";
import { safeGetItem, safeSetItem } from "@/utils/common/safeStorage";

const STORAGE_KEY = "bpim2_dashboard_pull_guide";

const isNeeded = () => canImportInApp() && safeGetItem(STORAGE_KEY) === null;
/** 引っ張って更新する手順を出すか。裏側で取得できるアプリで、一度閉じるまで出す */
export function usePullGuide() {
  // プロフィールを登録するまでは、その入力の面が先に出る
  const { user } = useUser();
  // 読み込み画面に覆われている間は出さない
  const isSplashGone = useSplashGone();
  const [isClosed, setIsClosed] = useState(false);

  const close = useCallback(() => {
    if (isNeeded()) safeSetItem(STORAGE_KEY, "1");
    setIsClosed(true);
  }, []);

  return { isOpen: isSplashGone && !!user && !isClosed && isNeeded(), close };
}

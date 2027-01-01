import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/router";
import { useUser } from "@/contexts/users/UserContext";
import { useSplashGone } from "@/hooks/common/useSplashGone";
import { useScoredVersions } from "@/hooks/scores/useScoredVersions";
import { safeGetItem, safeSetItem } from "@/utils/common/safeStorage";

const STORAGE_KEY = "bpim2_intro_seen";

/** 使い方の紹介を出すか。スコアが 1 件も無い人に、端末ごとに 1 回だけ出す */
export function useIntro() {
  const { user, fbUser, isLoading, error } = useUser();
  const { pathname } = useRouter();
  const isReady = useSplashGone();
  const [isDone, setIsDone] = useState(false);
  const isUnseen = isReady && !isDone && safeGetItem(STORAGE_KEY) === null;

  // 取得に失敗したときも user は null になるので、error で登録前と区別する
  const isUnregistered = !!fbUser && !isLoading && !error && !user;
  const { versions } = useScoredVersions(
    isUnseen && user && pathname === "/" ? user.userId : undefined,
  );
  const hasScores = !!versions?.length;

  const finish = useCallback(() => {
    safeSetItem(STORAGE_KEY, "1");
    setIsDone(true);
  }, []);

  // スコアのある人には出さないと決まるので、次からは調べない
  useEffect(() => {
    if (hasScores) safeSetItem(STORAGE_KEY, "1");
  }, [hasScores]);

  return {
    /** 読み込み画面が開き、出すかどうかを判断できるか */
    isReady,
    isOpen: isUnseen && (isUnregistered || versions?.length === 0),
    isUnregistered,
    finish,
  };
}

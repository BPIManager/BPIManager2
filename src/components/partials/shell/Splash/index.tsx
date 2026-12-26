import { useCallback, useEffect, useState } from "react";
import SplashScreen from "@/components/ui/complex/media/splash-screen/splash-screen";
import { useUser } from "@/contexts/users/UserContext";
import { useTranslation } from "@/hooks/common/useTranslation";

/** 読み込みが速くても、一瞬で切れないように見せる時間 */
const MIN_MS = 1100;
/** ログインの確認が返らなくても、開いて中の画面を見せる */
const MAX_MS = 8000;

/** サイトを開いた最初の 1 回だけ、ログインの確認が済むまで覆う */
export default function Splash() {
  const { isLoading } = useUser();
  const { t } = useTranslation();
  const [elapsed, setElapsed] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);
  const onGone = useCallback(() => setGone(true), []);

  useEffect(() => {
    const timers = [MIN_MS, MAX_MS].map((ms) =>
      window.setTimeout(() => setElapsed(ms), ms),
    );
    return () => timers.forEach(clearTimeout);
  }, []);

  // 開きはじめたら、あとで読み込みが始まっても閉じ直さない
  if (!leaving && (elapsed >= MAX_MS || (elapsed >= MIN_MS && !isLoading)))
    setLeaving(true);

  if (gone) return null;
  return (
    <SplashScreen
      leaving={leaving}
      onGone={onGone}
      label={t("common.loading")}
    />
  );
}

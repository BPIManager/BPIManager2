import { useCallback, useEffect, useState, type RefObject } from "react";
import { animateSpring, whenVisible } from "@/lib/motion";

const STORAGE_KEY = "bpim2_dashboard_swipe_tip";
const DELAY_MS = 1600;
const HIDE_MS = 7000;

const isSeen = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) !== null;
  } catch {
    return false;
  }
};

/**
 * 指で操作する端末で、はじめて開いたときだけ、横に払えることを数秒見せる。
 *
 * @param body - 一度だけ横に揺らす中身
 * @param ready - 中身の値が出たか
 */
export function useSwipeTip(
  body: RefObject<HTMLElement | null>,
  ready: boolean,
) {
  const [isShown, setIsShown] = useState(false);

  const dismiss = useCallback(() => {
    setIsShown(false);
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // 保存できなければ、次も出る
    }
  }, []);

  useEffect(() => {
    const el = body.current;
    const isTouch = window.matchMedia?.("(pointer: coarse)").matches;
    if (!ready || !el || !isTouch || isSeen()) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const stop = whenVisible(el, () => {
      timers.push(
        setTimeout(() => {
          // 待っている間に払っていたら出さない
          if (isSeen()) return;
          setIsShown(true);
          animateSpring(
            el,
            [
              { transform: "none" },
              { transform: "translateX(-22px)", offset: 0.35 },
              { transform: "none" },
            ],
            { duration: 1100, easing: "ease-in-out" },
          );
        }, DELAY_MS),
        setTimeout(dismiss, HIDE_MS),
      );
    });
    return () => {
      stop();
      timers.forEach(clearTimeout);
    };
  }, [body, ready, dismiss]);

  return { isShown, dismiss };
}

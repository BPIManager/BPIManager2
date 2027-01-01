import { useCallback, useEffect, useState } from "react";
import { prefersReducedMotion } from "@/lib/landing/motion";

/** active の間だけ 0 秒から 1 回再生し、最後で止まる。動きを減らす設定では最後の状態だけを見せる */
export function useClip(active: boolean, seconds: number) {
  const [time, setTime] = useState(0);
  const [run, setRun] = useState(0);
  const [wasActive, setWasActive] = useState(active);
  if (wasActive !== active) {
    setWasActive(active);
    if (active) setTime(0);
  }

  useEffect(() => {
    if (!active) return;
    let frame = 0;
    let last = performance.now();
    let sum = prefersReducedMotion() ? seconds : 0;
    const loop = (now: number) => {
      // rAF の時刻は effect より前のことがあり、タブを離れると大きく空く
      sum = Math.min(
        seconds,
        sum + Math.max(0, Math.min(0.05, (now - last) / 1000)),
      );
      last = now;
      setTime(sum);
      if (sum < seconds) frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [active, seconds, run]);

  const replay = useCallback(() => {
    setTime(0);
    setRun((r) => r + 1);
  }, []);
  return { time, isEnded: time >= seconds, replay };
}

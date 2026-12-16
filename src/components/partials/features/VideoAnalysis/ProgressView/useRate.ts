import { useEffect, useRef, useState } from "react";

/** 処理の速さ（frame/s）と残り時間（秒）。直近の進み方を指数移動平均でならす */
export function useRate(
  done: number,
  total: number,
): { fps: number | null; etaSec: number | null } {
  const last = useRef<{ done: number; at: number } | null>(null);
  const [fps, setFps] = useState<number | null>(null);
  useEffect(() => {
    const now = performance.now();
    const prev = last.current;
    last.current = { done, at: now };
    if (!prev || done <= prev.done || now <= prev.at) return;
    const v = ((done - prev.done) * 1000) / (now - prev.at);
    setFps((f) => (f === null ? v : f * 0.7 + v * 0.3));
  }, [done]);
  const etaSec = fps && fps > 0 ? Math.max(total - done, 0) / fps : null;
  return { fps, etaSec };
}

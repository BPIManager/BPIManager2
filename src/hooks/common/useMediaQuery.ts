import { useCallback, useSyncExternalStore } from "react";

/**
 * メディアクエリに一致しているかを返す。サーバー描画と初回の水和では false。
 * @param query `(min-width: 768px)` のような CSS メディアクエリ
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** Tailwind の md（768px）以上か */
export const useIsDesktop = () => useMediaQuery("(min-width: 768px)");

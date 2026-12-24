import { useEffect, useRef, useSyncExternalStore } from "react";
import { safeGetItem, safeSetItem } from "@/utils/common/safeStorage";

const KEY = "sidebar-pinned";

/** ページごとにレイアウトが作り直されても値を引き継ぐ、コンポーネントの外に置く小さな状態 */
const createStore = <T>(initial: () => T) => {
  const listeners = new Set<() => void>();
  let value: { v: T } | null = null;
  return {
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    get: () => (value ??= { v: initial() }).v,
    set: (next: T) => {
      value = { v: next };
      listeners.forEach((l) => l());
    },
  };
};

const pinnedStore = createStore(() => safeGetItem(KEY) === "true");
const hoveredStore = createStore(() => false);

/** サイドバーを固定しているか。遷移後の最初の描画から保存済みの値を使い、幅のアニメーションを出さない */
export function useSidebarPinned() {
  const pinned = useSyncExternalStore(
    pinnedStore.subscribe,
    pinnedStore.get,
    () => false,
  );
  const setPinned = (next: boolean) => {
    safeSetItem(KEY, String(next));
    pinnedStore.set(next);
  };
  return [pinned, setPinned] as const;
}

/**
 * サイドバーにマウスが乗っているか。遷移で作り直されても開いた表示を保つ
 *
 * 要素の mouseleave は、要素が作り直されたりウィンドウの外へ出たりすると届かないため、文書全体で見張る
 * @returns 乗っているかと、サイドバーの要素に付ける ref
 */
export function useSidebarHovered() {
  const ref = useRef<HTMLDivElement>(null);
  const hovered = useSyncExternalStore(
    hoveredStore.subscribe,
    hoveredStore.get,
    () => false,
  );

  useEffect(() => {
    const onOver = (e: MouseEvent) =>
      hoveredStore.set(!!ref.current?.contains(e.target as Node));
    const close = () => hoveredStore.set(false);
    const root = document.documentElement;
    document.addEventListener("mouseover", onOver);
    root.addEventListener("mouseleave", close);
    window.addEventListener("blur", close);
    return () => {
      document.removeEventListener("mouseover", onOver);
      root.removeEventListener("mouseleave", close);
      window.removeEventListener("blur", close);
    };
  }, []);

  return [hovered, ref] as const;
}

import { useSyncExternalStore } from "react";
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

/** サイドバーにマウスが乗っているか。サイドバーから遷移したときに開いた表示を保つ */
export function useSidebarHovered() {
  const hovered = useSyncExternalStore(
    hoveredStore.subscribe,
    hoveredStore.get,
    () => false,
  );
  return [hovered, hoveredStore.set] as const;
}

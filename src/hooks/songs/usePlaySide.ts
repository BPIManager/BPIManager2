import { useSyncExternalStore } from "react";
import { safeGetItem, safeSetItem } from "@/utils/common/safeStorage";
import type { PlaySide } from "@/utils/songs/laneLayout";

const STORAGE_KEY = "bpim2-play-side";
const listeners = new Set<() => void>();
let cache: PlaySide | null = null;
/** 保存できない環境でも、この画面で選んだサイドをリンクの指定で上書きしないための印 */
let chosen = false;

const getSnapshot = (): PlaySide => {
  cache ??= safeGetItem(STORAGE_KEY) === "2P" ? "2P" : "1P";
  return cache;
};

const subscribe = (onChange: () => void) => {
  listeners.add(onChange);
  return () => {
    listeners.delete(onChange);
  };
};

export const setPlaySide = (side: PlaySide) => {
  cache = side;
  chosen = true;
  safeSetItem(STORAGE_KEY, side);
  listeners.forEach((l) => l());
};

/** サイドを選んだことがない人にだけ、このサイドで見せる。選んだことにはしないので保存しない */
export const suggestPlaySide = (side: PlaySide) => {
  if (chosen || safeGetItem(STORAGE_KEY) !== null) return;
  cache = side;
  listeners.forEach((l) => l());
};

/** 譜面を見るプレーサイド。localStorage に保存し、譜面を出すすべての画面で同じ値を使う */
export function usePlaySide(): [PlaySide, (side: PlaySide) => void] {
  const side = useSyncExternalStore(subscribe, getSnapshot, () => "1P" as const);
  return [side, setPlaySide];
}

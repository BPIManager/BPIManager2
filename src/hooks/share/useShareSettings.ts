import { useSyncExternalStore } from "react";
import { safeGetItem, safeSetItem } from "@/utils/common/safeStorage";
import type { ShareSettings } from "@/types/share/card";

const STORAGE_KEY = "bpim2-share-settings";
const DEFAULTS: ShareSettings = {
  tab: "day",
  order: "top",
  shape: "long",
  showRadar: false,
  showName: true,
  topPeriod: "month",
  target: "summary",
};
const CHOICES = {
  tab: ["day", "song", "screen"],
  order: ["top", "growth"],
  shape: ["wide", "tall", "long"],
  topPeriod: ["version", "month", "week"],
  target: ["summary", "ranking", "list"],
} as const;

const listeners = new Set<() => void>();
let cache: ShareSettings | null = null;

/** 壊れた値は、その項目だけ既定に戻す */
const read = (): ShareSettings => {
  let raw: Partial<Record<keyof ShareSettings, unknown>> | null = null;
  try {
    raw = JSON.parse(safeGetItem(STORAGE_KEY) ?? "null");
  } catch {
    return DEFAULTS;
  }
  const choice = <T extends string>(
    value: unknown,
    options: readonly T[],
    fallback: T,
  ): T => options.find((v) => v === value) ?? fallback;
  const flag = (key: "showRadar" | "showName"): boolean => {
    const value = raw?.[key];
    return typeof value === "boolean" ? value : DEFAULTS[key];
  };
  return {
    tab: choice(raw?.tab, CHOICES.tab, DEFAULTS.tab),
    order: choice(raw?.order, CHOICES.order, DEFAULTS.order),
    shape: choice(raw?.shape, CHOICES.shape, DEFAULTS.shape),
    showRadar: flag("showRadar"),
    showName: flag("showName"),
    topPeriod: choice(raw?.topPeriod, CHOICES.topPeriod, DEFAULTS.topPeriod),
    target: choice(raw?.target, CHOICES.target, DEFAULTS.target),
  };
};

const getSnapshot = (): ShareSettings => (cache ??= read());

const subscribe = (onChange: () => void) => {
  listeners.add(onChange);
  return () => {
    listeners.delete(onChange);
  };
};

export const setShareSettings = (patch: Partial<ShareSettings>) => {
  cache = { ...getSnapshot(), ...patch };
  safeSetItem(STORAGE_KEY, JSON.stringify(cache));
  listeners.forEach((l) => l());
};

/** シェアするときの選択。localStorage に保存し、次に開いたときも同じ選択から始める */
export const useShareSettings = (): ShareSettings =>
  useSyncExternalStore(subscribe, getSnapshot, () => DEFAULTS);

import { useSyncExternalStore } from "react";
import { safeGetItem, safeSetItem } from "@/utils/common/safeStorage";
import type {
  NextTargetMode,
  NextTargetSetting,
} from "@/utils/songs/nextTarget";

/** bpi は BPI 算出対象曲の一覧、all は全曲一覧（☆10 以下を含み、BPI を使わない） */
export type NextTargetScope = "bpi" | "all";
type Settings = Record<NextTargetScope, NextTargetSetting>;

export const NEXT_TARGET_MODES: Record<NextTargetScope, NextTargetMode[]> = {
  bpi: ["bpi", "rank", "customBpi", "customRate"],
  all: ["rank", "customRate"],
};

/** 自分で決める値の範囲 */
export const NEXT_TARGET_RANGE = {
  customBpi: { min: -15, max: 200 },
  customRate: { min: 1, max: 100 },
} as const;

const STORAGE_KEY = "bpim2-next-target";
const DEFAULTS: Settings = {
  bpi: { mode: "bpi", bpi: 50, rate: 95 },
  all: { mode: "rank", bpi: 50, rate: 95 },
};

const listeners = new Set<() => void>();
let cache: Settings | null = null;

const inRange = (
  value: unknown,
  { min, max }: { min: number; max: number },
): value is number => typeof value === "number" && value >= min && value <= max;

/** 壊れた値や範囲外の値は、その項目だけ既定に戻す */
const parseScope = (
  scope: NextTargetScope,
  raw: Partial<NextTargetSetting> | undefined,
): NextTargetSetting => ({
  mode:
    NEXT_TARGET_MODES[scope].find((m) => m === raw?.mode) ??
    DEFAULTS[scope].mode,
  bpi: inRange(raw?.bpi, NEXT_TARGET_RANGE.customBpi)
    ? raw.bpi
    : DEFAULTS[scope].bpi,
  rate: inRange(raw?.rate, NEXT_TARGET_RANGE.customRate)
    ? raw.rate
    : DEFAULTS[scope].rate,
});

const read = (): Settings => {
  try {
    const raw = JSON.parse(
      safeGetItem(STORAGE_KEY) ?? "null",
    ) as Partial<Settings> | null;
    return {
      bpi: parseScope("bpi", raw?.bpi),
      all: parseScope("all", raw?.all),
    };
  } catch {
    return DEFAULTS;
  }
};

const getSnapshot = (): Settings => (cache ??= read());

const subscribe = (onChange: () => void) => {
  listeners.add(onChange);
  return () => {
    listeners.delete(onChange);
  };
};

export const setNextTarget = (
  scope: NextTargetScope,
  patch: Partial<NextTargetSetting>,
) => {
  const current = getSnapshot();
  cache = { ...current, [scope]: { ...current[scope], ...patch } };
  safeSetItem(STORAGE_KEY, JSON.stringify(cache));
  listeners.forEach((l) => l());
};

/** 曲ごとに出す「次の目標」の決め方。localStorage に保存し、次の目標を出すすべての場所で同じ値を使う */
export function useNextTarget(scope: NextTargetScope): NextTargetSetting {
  return useSyncExternalStore(subscribe, getSnapshot, () => DEFAULTS)[scope];
}

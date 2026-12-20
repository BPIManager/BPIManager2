import { useSyncExternalStore } from "react";
import { safeGetItem, safeSetItem } from "@/utils/common/safeStorage";

const STORAGE_KEY = "bpim2-chart-zoom";
export const CHART_ZOOM_DEFAULT = 1.4;
export const CHART_ZOOM_MIN = 0.6;
export const CHART_ZOOM_MAX = 2.8;
const listeners = new Set<() => void>();
let cache: number | null = null;

const clamp = (v: number) => Math.min(CHART_ZOOM_MAX, Math.max(CHART_ZOOM_MIN, v));

const getSnapshot = (): number => {
  if (cache === null) {
    const saved = Number(safeGetItem(STORAGE_KEY));
    cache = Number.isFinite(saved) && saved > 0 ? clamp(saved) : CHART_ZOOM_DEFAULT;
  }
  return cache;
};

const subscribe = (onChange: () => void) => {
  listeners.add(onChange);
  return () => {
    listeners.delete(onChange);
  };
};

export const setChartZoom = (zoom: number) => {
  cache = clamp(zoom);
  safeSetItem(STORAGE_KEY, String(cache));
  listeners.forEach((l) => l());
};

/** 譜面の縦の縮尺（1 単位あたりの px）。localStorage に保存し、譜面を出すすべての画面で同じ値を使う */
export function useChartZoom(): [number, (zoom: number) => void] {
  const zoom = useSyncExternalStore(subscribe, getSnapshot, () => CHART_ZOOM_DEFAULT);
  return [zoom, setChartZoom];
}

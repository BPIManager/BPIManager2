import path from "path";

import type { IIDXVersion } from "@/types/iidx/version";

export function getOutputFile(version: IIDXVersion) {
  return path.join(
    process.cwd(),
    `public/data/info/arena_official/${version}/latest.json`,
  );
}

export function getMetricsDir(version: IIDXVersion) {
  return path.join(
    process.cwd(),
    `public/data/metrics/arena_official/${version}`,
  );
}

export function getActiveFile(version: IIDXVersion) {
  return path.join(process.cwd(), `public/data/info/arena_official/${version}/active.json`);
}

export function getActiveBackupFile(version: IIDXVersion, windowStart: string, generatedAt: string) {
  const fmt = (iso: string) => iso.slice(0, 16).replace(/[T:]/g, "-");
  return path.join(
    process.cwd(),
    `public/data/info/arena_official/${version}/old/${fmt(windowStart)}~${fmt(generatedAt)}.json`,
  );
}

export function roundTo15Min(date: Date): Date {
  const ms = 15 * 60 * 1000;
  return new Date(Math.floor(date.getTime() / ms) * ms);
}

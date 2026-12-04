/**
 * 統計への協力（動画と解析結果を送るか）の同意と、送るときに使う端末ごとの ID。
 * この端末のブラウザにだけ保存する（ログインとは結び付けない）
 */

const CONSENT_KEY = "videoAnalysis.statsConsent";
const DEVICE_KEY = "videoAnalysis.deviceId";

/** 同意の状態。まだ聞いていなければ null */
export type StatsConsent = boolean | null;

const read = (k: string): string | null => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};

const write = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v);
  } catch {
    // 保存できない（プライベートブラウズなど）ときは、次の解析でもう一度聞く
  }
};

export function getStatsConsent(): StatsConsent {
  const v = read(CONSENT_KEY);
  return v === "yes" ? true : v === "no" ? false : null;
}

const listeners = new Set<() => void>();

export function setStatsConsent(agree: boolean) {
  write(CONSENT_KEY, agree ? "yes" : "no");
  listeners.forEach((l) => l());
}

/** 同意の変更を知らせる（useSyncExternalStore 用） */
export function subscribeStatsConsent(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** 端末ごとのランダムな ID（送ったものを端末単位でまとめるため。個人とは結び付かない） */
export function deviceId(): string {
  const v = read(DEVICE_KEY);
  if (v && /^[A-Za-z0-9_-]{8,64}$/.test(v)) return v;
  const id = crypto.randomUUID();
  write(DEVICE_KEY, id);
  return id;
}

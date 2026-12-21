import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
dayjs.extend(utc);

export interface FeedCursor {
  lastPlayed: Date;
  logId: number;
}

/** カーソルは `<lastPlayed ISO>|<logId>`。logId の無い旧形式（ISO のみ）は logId を無限大扱いにして、その秒の行を落とさない */
export function parseFeedCursor(raw: string | undefined): FeedCursor | null {
  if (!raw) return null;
  const [iso, id] = raw.split("|");
  const lastPlayed = dayjs.utc(iso);
  if (!lastPlayed.isValid()) return null;
  const logId = id === undefined ? Number.MAX_SAFE_INTEGER : Number(id);
  return Number.isFinite(logId) ? { lastPlayed: lastPlayed.toDate(), logId } : null;
}

export const formatFeedCursor = (lastPlayed: string | Date, logId: number): string =>
  `${dayjs.utc(lastPlayed).toISOString()}|${logId}`;

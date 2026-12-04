/**
 * 不具合の報告に添える、ブラウザの直近のログ（console の error・warn、捕まえられなかった例外、失敗した fetch）。
 * 送るときにだけ使い、ほかへは出さない。トークン等が載らないよう、fetch はメソッド・パス・状態だけを残す
 */

type Entry = { at: number; text: string };

/** 残す件数と、1 件の長さの上限 */
const MAX_ENTRIES = 50;
const MAX_TEXT = 500;

const entries: Entry[] = [];
let installed = false;

function push(text: string) {
  entries.push({ at: Date.now(), text: text.length > MAX_TEXT ? `${text.slice(0, MAX_TEXT)}…` : text });
  if (entries.length > MAX_ENTRIES) entries.shift();
}

const describe = (v: unknown): string => {
  if (v instanceof Error) return `${v.name}: ${v.message}`;
  if (typeof v === "string") return v;
  try {
    return JSON.stringify(v);
  } catch {
    return String(v);
  }
};

/** クエリを除いた、オリジンからのパス（同じオリジンなら）か URL */
function pathOf(input: RequestInfo | URL): string {
  try {
    const u = new URL(input instanceof Request ? input.url : String(input), location.href);
    return u.origin === location.origin ? u.pathname : `${u.origin}${u.pathname}`;
  } catch {
    return "?";
  }
}

/** ログを取り始める（ブラウザで 1 回だけ） */
export function installFeedbackLog() {
  if (installed || typeof window === "undefined") return;
  installed = true;
  for (const level of ["error", "warn"] as const) {
    const original = console[level].bind(console);
    console[level] = (...args: unknown[]) => {
      push(`console.${level}: ${args.map(describe).join(" ")}`);
      original(...args);
    };
  }
  window.addEventListener("error", (e) => push(`error: ${e.message} (${e.filename}:${e.lineno})`));
  window.addEventListener("unhandledrejection", (e) => push(`unhandledrejection: ${describe(e.reason)}`));
  const originalFetch = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    const method = init?.method ?? (input instanceof Request ? input.method : "GET");
    try {
      const res = await originalFetch(input, init);
      if (!res.ok) push(`fetch ${method} ${pathOf(input)} → ${res.status}`);
      return res;
    } catch (e) {
      push(`fetch ${method} ${pathOf(input)} → ${describe(e)}`);
      throw e;
    }
  };
}

/** 送信欄に入れるログの文。環境（ページ・ブラウザ）と、取った順のログ */
export function feedbackLogText(context?: string): string {
  const time = (at: number) => new Date(at).toISOString().slice(11, 19);
  const lines = [
    ...(context ? [context, ""] : []),
    `page: ${location.pathname}`,
    `userAgent: ${navigator.userAgent}`,
    `viewport: ${window.innerWidth}x${window.innerHeight}`,
    "",
    ...(entries.length ? entries.map((e) => `[${time(e.at)}] ${e.text}`) : ["(no errors logged)"]),
  ];
  return lines.join("\n");
}

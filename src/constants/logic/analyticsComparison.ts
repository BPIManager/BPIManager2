/** 比較ページで同時に選べるターゲットの上限（取得フックを固定個数で呼ぶため、この値と`useMultiAnalyticsComparison`の呼び出し数を揃える） */
export const MAX_ANALYTICS_TARGETS = 5;

/** MCP の compare_scores で選べる比較相手。比較ページの種類に、DJ NAME での指定を加えたもの */
export const COMPARE_TARGET_KINDS = [
  "djName",
  "user",
  "arena",
  "rival-avg",
  "rival-top",
  "self-version",
  "self-best",
  "self-best-excl",
  "top-ranker",
  "wr",
  "aaa",
  "max-",
] as const;

import type { FeedbackKind } from "@/types/feedback";

/** 不具合・要望を受け付ける Google フォーム（BPIM2 の中の送信欄から、サーバー経由でここへ送る） */
export const FEEDBACK_FORM_RESPONSE_URL = "https://docs.google.com/forms/d/e/1FAIpQLSdzf-7lOkA22UTiCiiaqWt38LsymVGRRjbsa8o8keqV2z-ejw/formResponse";

/** フォームの質問ごとの input name */
export const FEEDBACK_ENTRY = {
  contact: "entry.1236066102",
  uid: "entry.31846286",
  kind: "entry.1758417972",
  target: "entry.757986381",
  detail: "entry.89319324",
  log: "entry.2135015865",
} as const;

/** 種別の選択肢。フォームの選択肢の文字と完全に一致させる（画面の言語に関係なくこの文字で送る） */
export const FEEDBACK_KIND_OPTION: Record<FeedbackKind, string> = {
  bug: "不具合報告",
  request: "機能要望",
  question: "使用方法や仕様に関する質問",
};

/** 送れる長さの上限（文字数） */
export const FEEDBACK_LIMITS = { contact: 200, target: 1000, detail: 5000, log: 20000 } as const;

/** 送信欄から案内する、よくある質問のページ */
export const FEEDBACK_FAQ_URL = "https://app.notion.com/p/32a9989ca87a800eb1fdf56cbbc657b6";

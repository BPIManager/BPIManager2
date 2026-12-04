/** 問い合わせの種別 */
export type FeedbackKind = "bug" | "request" | "question";

/** 送信欄から API へ送る内容。ユーザー ID はサーバーが ID トークンから付ける */
export type FeedbackPayload = {
  kind: FeedbackKind;
  /** 不具合・要望があるページの URL か、機能の説明 */
  target: string;
  detail: string;
  /** 返信が必要なときの連絡先（任意） */
  contact: string;
  /** ブラウザのログ（任意） */
  log: string;
};

/** 送信欄を開くときに、呼び出し側が入れておく値 */
export type FeedbackOpenOptions = {
  /** 対象のページ・機能。指定すると、その欄は出さずにこの値で送る */
  target?: string;
  kind?: FeedbackKind;
  /** ログの先頭に足す文（画面に出たエラーなど） */
  context?: string;
};

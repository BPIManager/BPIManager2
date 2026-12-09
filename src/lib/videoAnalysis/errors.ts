/**
 * 動画分析の処理が失敗した理由。Worker をまたいでも伝わるよう、メッセージを「va:理由[:補足]」の文字列にする。
 * 画面では理由ごとの翻訳を出し、補足（数や名前）はそのまま添える
 */
export type VideoAnalysisErrorCode =
  | "noVideoTrack"
  | "codecUnsupported"
  | "ocrModel"
  | "textageFetch"
  | "chartScriptMissing"
  | "chartSymbol"
  | "soflan"
  | "chartNotReadable"
  | "chartNotFound"
  | "noJudgeChange"
  | "noJudgePanel"
  | "noteCountMismatch"
  | "exportInvalid"
  | "exportUnsupported"
  | "noMisses"
  | "cancelled";

const PREFIX = "va:";

/** 理由付きのエラーを作る */
export const analysisError = (code: VideoAnalysisErrorCode, detail?: string | number): Error =>
  new Error(`${PREFIX}${code}${detail === undefined ? "" : `:${detail}`}`);

/** エラーのメッセージから理由と補足を取り出す（動画分析のエラーでなければ null） */
export function parseAnalysisError(message: string): { code: VideoAnalysisErrorCode; detail: string | null } | null {
  if (!message.startsWith(PREFIX)) return null;
  const [code, ...rest] = message.slice(PREFIX.length).split(":");
  return { code: code as VideoAnalysisErrorCode, detail: rest.length ? rest.join(":") : null };
}

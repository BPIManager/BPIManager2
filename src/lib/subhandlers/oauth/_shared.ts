/** OAuth の応答は RFC 6749・7591 の形に従うので、共通エンベロープではなくステータスと本文をそのまま返す */
export interface OAuthResult {
  status: number;
  body: Record<string, unknown>;
}

export const reply = (status: number, body: Record<string, unknown>): OAuthResult => ({ status, body });

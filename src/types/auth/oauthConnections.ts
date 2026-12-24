/** 設定画面に出す、連携中の MCP クライアント */
export interface OAuthConnection {
  clientId: string;
  /** 自動登録のときにクライアントが名乗った名前。確かめたものではない */
  clientName: string | null;
  redirectHosts: string[];
  connectedAt: string;
  expiresAt: string;
}

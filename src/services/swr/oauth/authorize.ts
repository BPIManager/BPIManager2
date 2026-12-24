import type { User as FirebaseUser } from "firebase/auth";
import { authFetch } from "@/utils/common/fetch";

// /api/oauth/** は OAuth の規格に沿った応答で、v2 の共通エンベロープではない

export interface OAuthClientIdentity {
  clientName: string | null;
  redirectHosts: string[];
  redirectUriRegistered: boolean;
}

export async function fetchOAuthClientIdentity(
  clientId: string,
  redirectUri: string,
): Promise<OAuthClientIdentity> {
  const query = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
  });
  const res = await fetch(`/api/oauth/client?${query}`);
  if (!res.ok) throw new Error("client lookup failed");
  return res.json();
}

/** 接続に同意する。成功なら戻り先の URL、失敗なら API のエラー文（あれば）を返す */
export async function submitOAuthConsent(
  fbUser: FirebaseUser,
  params: {
    client_id?: string;
    redirect_uri?: string;
    code_challenge?: string;
    code_challenge_method?: string;
    state?: string;
  },
): Promise<{ redirectUrl: string } | { message?: string }> {
  const res = await authFetch("/api/oauth/consent", "POST", fbUser, params);
  const data = await res.json();
  return res.ok ? { redirectUrl: data.redirectUrl } : { message: data.message };
}

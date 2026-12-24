import type { User as FirebaseUser } from "firebase/auth";
import { authFetch } from "@/utils/common/fetch";
import { unwrapApiResponse } from "@/services/swr/fetchV2";

export async function revokeOAuthConnection(
  url: string,
  fbUser: FirebaseUser | null | undefined,
  clientId: string,
): Promise<void> {
  const res = await authFetch(url, "DELETE", fbUser ?? null, {
    client_id: clientId,
  });
  await unwrapApiResponse(res);
}

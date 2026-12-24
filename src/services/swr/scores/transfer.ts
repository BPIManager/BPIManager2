import type { User as FirebaseUser } from "firebase/auth";
import { API_V2_PREFIX } from "@/constants/logic/apiEndpoints";
import { unwrapApiResponse } from "@/services/swr/fetchV2";
import { authFetch } from "@/utils/common/fetch";

/** 旧 BPIM（Firestore）のスコアを取り込む。ID トークンは取り直してから送る */
export async function transferLegacyScores(fbUser: FirebaseUser): Promise<void> {
  const res = await authFetch(
    `${API_V2_PREFIX}/users/${fbUser.uid}/scores/transfer`,
    "POST",
    fbUser,
    undefined,
    true,
  );
  await unwrapApiResponse(res);
}

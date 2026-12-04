import type { User as FirebaseUser } from "firebase/auth";
import { authFetch } from "@/utils/common/fetch";
import type { FeedbackPayload } from "@/types/feedback";

/** 不具合・要望を送る。ログインしていれば ID トークンを付ける（ユーザー ID はサーバーが付ける） */
export async function sendFeedback(payload: FeedbackPayload, fbUser: FirebaseUser | null): Promise<void> {
  const res = await authFetch("/api/v1/feedback", "POST", fbUser, payload);
  if (!res.ok) throw new Error(res.status === 429 ? "rateLimited" : "failed");
}

import { z } from "zod";
import { err, ok } from "@/middlewares/api/apiResult";
import { FEEDBACK_ENTRY, FEEDBACK_FORM_RESPONSE_URL, FEEDBACK_KIND_OPTION, FEEDBACK_LIMITS } from "@/constants/site/feedbackForm";
import type { HandlerResult } from "@/types/api";

const schema = z.object({
  kind: z.enum(["bug", "request", "question"]),
  target: z.string().trim().min(1).max(FEEDBACK_LIMITS.target),
  detail: z.string().trim().min(1).max(FEEDBACK_LIMITS.detail),
  contact: z.string().trim().max(FEEDBACK_LIMITS.contact).default(""),
  log: z.string().max(FEEDBACK_LIMITS.log).default(""),
});

/**
 * 不具合・要望を Google フォームへ送る（ブラウザから直接は送れない＝CORS のため、サーバーから送る）
 * @param uid ID トークンから求めたユーザー ID（未ログインなら空）
 */
export async function submitFeedback(body: unknown, uid: string): Promise<HandlerResult<{ sent: true }>> {
  const parsed = schema.safeParse(body);
  if (!parsed.success) return err(400, "Invalid feedback");
  const f = parsed.data;
  const form = new URLSearchParams({
    [FEEDBACK_ENTRY.kind]: FEEDBACK_KIND_OPTION[f.kind],
    [FEEDBACK_ENTRY.target]: f.target,
    [FEEDBACK_ENTRY.detail]: f.detail,
    [FEEDBACK_ENTRY.contact]: f.contact,
    [FEEDBACK_ENTRY.uid]: uid,
    [FEEDBACK_ENTRY.log]: f.log,
  });
  const res = await fetch(FEEDBACK_FORM_RESPONSE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: form,
    signal: AbortSignal.timeout(10000),
  }).catch(() => null);
  if (!res?.ok) {
    console.error("feedback: google form rejected", res?.status);
    return err(502, "Failed to send feedback");
  }
  return ok({ sent: true });
}

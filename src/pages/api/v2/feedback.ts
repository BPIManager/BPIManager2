import type { NextApiRequest, NextApiResponse } from "next";
import { submitFeedback } from "@/lib/subhandlers/feedback";
import { err, writeV2Result } from "@/middlewares/api/apiResult";
import { resolveOptionalUid } from "@/middlewares/api/resolveOptionalUid";
import { withRateLimit } from "@/middlewares/api/withRateLimit";

/** 不具合・要望の送信。ログインしていなくても送れる（ログインしていればユーザー ID を付ける） */
const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return writeV2Result(res, err(405, "Method Not Allowed"));
  }
  const uid = await resolveOptionalUid(req);
  writeV2Result(res, await submitFeedback(req.body, uid));
};

export default withRateLimit(handler, {
  windowMs: 10 * 60 * 1000,
  max: 5,
  name: "feedback",
});

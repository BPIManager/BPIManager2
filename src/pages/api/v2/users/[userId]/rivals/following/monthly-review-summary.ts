import type { NextApiRequest, NextApiResponse } from "next";
import { handleRivalMonthlyReviewSummary } from "@/lib/subhandlers/rivals";
import { withRateLimit } from "@/middlewares/api/withRateLimit";
import { buildMeta, withMeta, writeV2Result, err } from "@/middlewares/api/apiResult";

async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "GET") {
    writeV2Result(res, err(405, "Method Not Allowed"));
    return;
  }
  const { result, targetUserId, viewerId } =
    await handleRivalMonthlyReviewSummary(req);
  writeV2Result(res, withMeta(result, buildMeta(viewerId, targetUserId)));
}

/** IP 単位で 1 分に 20 回まで（フォロー先全員分の時系列再構築が重いため） */
export default withRateLimit(handler, {
  windowMs: 60_000,
  max: 20,
  name: "rival-monthly-review-summary",
});

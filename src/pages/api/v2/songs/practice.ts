import type { NextApiRequest, NextApiResponse } from "next";
import { handlePracticeSongs } from "@/lib/subhandlers/songs";
import { err, writeV2Result } from "@/middlewares/api/apiResult";

/** 要素（縦連・皿など）が強い譜面の一覧。認証不要 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "GET")
    return writeV2Result(res, err(405, "Method not allowed"));
  const result = await handlePracticeSongs(req);
  if (result.ok)
    res.setHeader(
      "Cache-Control",
      "public, s-maxage=3600, stale-while-revalidate=86400",
    );
  writeV2Result(res, result);
}

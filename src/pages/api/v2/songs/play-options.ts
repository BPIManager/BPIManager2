import type { NextApiRequest, NextApiResponse } from "next";
import { handleRecommendedPlayOptions } from "@/lib/subhandlers/songs";
import { err, writeV2Result } from "@/middlewares/api/apiResult";

/** 全譜面の、1P・2P それぞれのおすすめのオプション（一覧の絞り込み用）。認証不要 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "GET")
    return writeV2Result(res, err(405, "Method not allowed"));
  const result = await handleRecommendedPlayOptions();
  if (result.ok)
    res.setHeader(
      "Cache-Control",
      "public, s-maxage=3600, stale-while-revalidate=86400",
    );
  writeV2Result(res, result);
}

import type { NextApiRequest, NextApiResponse } from "next";
import { handleSongElements } from "@/lib/subhandlers/songs";
import { err, writeV2Result } from "@/middlewares/api/apiResult";

/** 1 譜面の要素の強さと、その練習曲。認証不要 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "GET")
    return writeV2Result(res, err(405, "Method not allowed"));
  const result = await handleSongElements(req);
  if (result.ok)
    res.setHeader(
      "Cache-Control",
      "public, s-maxage=3600, stale-while-revalidate=86400",
    );
  writeV2Result(res, result);
}

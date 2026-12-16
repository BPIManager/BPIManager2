import type { NextApiRequest, NextApiResponse } from "next";
import { handleSongSimilarGroups } from "@/lib/subhandlers/songs";
import { writeV2Result } from "@/middlewares/api/apiResult";

/** 似ている曲の、共通する要素ごとの数 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "GET") {
    res.status(405).end();
    return;
  }
  writeV2Result(res, await handleSongSimilarGroups(req));
}

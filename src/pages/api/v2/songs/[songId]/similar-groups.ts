import type { NextApiRequest, NextApiResponse } from "next";
import { handleSongSimilarGroups } from "@/lib/subhandlers/songs";
import { writeV2Result, err } from "@/middlewares/api/apiResult";

/** 似ている曲の、共通する要素ごとの数 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "GET") {
    writeV2Result(res, err(405, "Method Not Allowed"));
    return;
  }
  writeV2Result(res, await handleSongSimilarGroups(req));
}

import type { NextApiRequest, NextApiResponse } from "next";
import { handleSongPlayOptions } from "@/lib/subhandlers/songs";
import { err, writeV2Result } from "@/middlewares/api/apiResult";

/** 正規・MIRROR・R-RANDOM・RANDOM の当たり確率と、おすすめのオプション・高評価の数。ログインしていれば自分の高評価も返す */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "GET")
    return writeV2Result(res, err(405, "Method not allowed"));
  writeV2Result(res, await handleSongPlayOptions(req));
}

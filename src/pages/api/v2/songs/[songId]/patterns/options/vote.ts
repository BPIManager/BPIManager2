import type { NextApiRequest, NextApiResponse } from "next";
import { handleSongPlayOptionVote } from "@/lib/subhandlers/songs";
import { err, writeV2Result } from "@/middlewares/api/apiResult";

/** オプションへの高評価を付ける（POST）・取り消す（DELETE）。要ログイン */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "POST" && req.method !== "DELETE")
    return writeV2Result(res, err(405, "Method not allowed"));
  writeV2Result(res, await handleSongPlayOptionVote(req));
}

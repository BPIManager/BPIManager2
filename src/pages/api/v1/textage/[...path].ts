import type { NextApiRequest, NextApiResponse } from "next";
import { fetchTextage } from "@/lib/subhandlers/textage";
import { writeV1Result } from "@/middlewares/api/apiResult";

/**
 * 動画分析が使う textage の中継（textage は CORS を許可していない）。/textage/ から rewrites で来る。
 * HTML として返すと CDN が UTF-8 とみなして Shift_JIS を書き換えるため、バイト列として返す
 */
const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).end();
  }
  const result = await fetchTextage(req.query.path);
  if (!result.ok) return writeV1Result(res, result);
  res.setHeader("Content-Type", "application/octet-stream");
  res.setHeader("Cache-Control", "public, max-age=3600");
  res.status(200).send(result.body);
};

export default handler;

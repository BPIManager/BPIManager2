import type { NextApiRequest, NextApiResponse } from "next";
import { readPublicDataFile } from "@/lib/subhandlers/publicData";
import { writeV1Result } from "@/middlewares/api/apiResult";

/**
 * /data/ のうち静的配信に無いファイルの受け皿。next.config.ts の fallback rewrite から来る。
 * 中身は cron が上書きし続けるので、静的配信と同じく毎回再検証させる
 */
const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).end();
  }
  const result = await readPublicDataFile(req.query.path);
  if (!result.ok) return writeV1Result(res, result);
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
  res.status(200).send(result.body);
};

export default handler;

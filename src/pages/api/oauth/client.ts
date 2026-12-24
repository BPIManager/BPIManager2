import { NextApiRequest, NextApiResponse } from "next";
import { handleOAuthClientInfo } from "@/lib/subhandlers/oauth";
import { withRateLimit } from "@/middlewares/api/withRateLimit";

/**
 * 同意画面が接続元クライアントの身元(名前・リダイレクト先ホスト)を
 * 表示するための公開エンドポイント。ログイン前に呼ばれるため認証は不要。
 */
async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).json({ message: "Method Not Allowed" });
  }
  const { status, body } = await handleOAuthClientInfo(req);
  return res.status(status).json(body);
}

export default withRateLimit(handler, { windowMs: 60_000, max: 60, name: "oauth-client" });

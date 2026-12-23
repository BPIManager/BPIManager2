import { NextApiRequest, NextApiResponse } from "next";
import { handleOAuthRegister } from "@/lib/subhandlers/oauth";
import { withRateLimit } from "@/middlewares/api/withRateLimit";

async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ error: "invalid_request" });
  }
  const { status, body } = await handleOAuthRegister(req);
  return res.status(status).json(body);
}

export default withRateLimit(handler, { windowMs: 60_000, max: 20, name: "oauth-register" });

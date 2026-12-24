import { NextApiResponse } from "next";
import { handleOAuthConsent } from "@/lib/subhandlers/oauth";
import {
  AuthenticatedNextApiRequest,
  withAuth,
} from "@/middlewares/api/withAuth";
import { consentSchema } from "@/schemas/oauth";
import { parseBody } from "@/lib/nextRequest/parseBody";

async function handler(req: AuthenticatedNextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ message: "Method Not Allowed" });
  }

  const body = parseBody(consentSchema, req.body, res);
  if (!body) return;

  const result = await handleOAuthConsent(req.authUid, body);
  return res.status(result.status).json(result.body);
}

export default withAuth(handler, { rejectApiKeySession: true });

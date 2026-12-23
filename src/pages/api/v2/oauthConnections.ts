import type { NextApiResponse } from "next";
import {
  AuthenticatedNextApiRequest,
  withAuth,
} from "@/middlewares/api/withAuth";
import {
  handleListOauthConnections,
  handleRevokeOauthConnection,
} from "@/lib/subhandlers/auth";
import type { HandleOutcome } from "@/lib/subhandlers/shared";
import { buildMeta, withMeta, writeV2Result, err } from "@/middlewares/api/apiResult";

/** 自分が連携している MCP クライアントの一覧と、連携の解除 */
async function handler(req: AuthenticatedNextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET" && req.method !== "DELETE") {
    res.setHeader("Allow", ["GET", "DELETE"]);
    writeV2Result(res, err(405, "Method Not Allowed"));
    return;
  }
  const { result, targetUserId, viewerId }: HandleOutcome<unknown> =
    req.method === "GET"
      ? await handleListOauthConnections(req)
      : await handleRevokeOauthConnection(req);
  writeV2Result(res, withMeta(result, buildMeta(viewerId, targetUserId)));
}

export default withAuth(handler, { rejectApiKeySession: true });

import type { NextApiResponse } from "next";
import {
  AuthenticatedNextApiRequest,
  withAuth,
} from "@/middlewares/api/withAuth";
import {
  handleRankingTabsGet,
  handleRankingTabsPut,
} from "@/lib/subhandlers/savedComparisons";
import { buildMeta, withMeta, writeV2Result, err } from "@/middlewares/api/apiResult";

async function handler(req: AuthenticatedNextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET" && req.method !== "PUT") {
    res.setHeader("Allow", ["GET", "PUT"]);
    writeV2Result(res, err(405, "Method Not Allowed"));
    return;
  }

  const { result, targetUserId, viewerId } =
    req.method === "GET"
      ? await handleRankingTabsGet(req)
      : await handleRankingTabsPut(req);

  writeV2Result(res, withMeta(result, buildMeta(viewerId, targetUserId)));
}

export default withAuth(handler);

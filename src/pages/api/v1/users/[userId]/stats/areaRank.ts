import { withUserApiHandler } from "@/middlewares/api/withUserApiHandler";
import { parseQuery } from "@/lib/nextRequest/parseBody";
import { z } from "zod";
import { handleStatsAreaRank } from "@/lib/subhandlers/stats";
import { writeV1Result } from "@/middlewares/api/apiResult";

export default withUserApiHandler(
  (req, res) => {
    return parseQuery(z.object({ userId: z.string() }), req.query, res);
  },
  async (req, res, query, access) => {
    writeV1Result(res, await handleStatsAreaRank({ ...query, viewerId: access.viewerId ?? null }));
  },
);

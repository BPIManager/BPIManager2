import { withUserApiHandler } from "@/middlewares/api/withUserApiHandler";
import { parseQueryV2 } from "@/lib/nextRequest/parseBody";
import { z } from "zod";
import { handleStatsAreaRank } from "@/lib/subhandlers/stats";
import {
  accessError,
  buildMeta,
  withMeta,
  writeV2Result,
} from "@/middlewares/api/apiResult";

export default withUserApiHandler(
  (req, res) => {
    return parseQueryV2(z.object({ userId: z.string() }), req.query, res);
  },
  async (req, res, query, access) => {
    writeV2Result(
      res,
      withMeta(
        await handleStatsAreaRank({ ...query, viewerId: access.viewerId ?? null }),
        buildMeta(access.viewerId ?? null, query.userId),
      ),
    );
  },
  { onReject: (res, access) => writeV2Result(res, accessError(access)!) },
);

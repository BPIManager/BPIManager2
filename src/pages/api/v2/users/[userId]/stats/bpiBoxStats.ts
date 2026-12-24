import { withUserApiHandler } from "@/middlewares/api/withUserApiHandler";
import { parseFilteredStatsQueryV2 } from "@/lib/nextRequest/parseStatsQueries";
import { handleStatsBpiBoxStats } from "@/lib/subhandlers/stats";
import {
  accessError,
  buildMeta,
  withMeta,
  writeV2Result,
} from "@/middlewares/api/apiResult";

export default withUserApiHandler(
  (req, res) => {
    return parseFilteredStatsQueryV2(req.query, res);
  },
  async (req, res, query, access) => {
    writeV2Result(
      res,
      withMeta(
        await handleStatsBpiBoxStats(query, req),
        buildMeta(access.viewerId ?? null, query.userId),
      ),
    );
  },
  { onReject: (res, access) => writeV2Result(res, accessError(access)!) },
);

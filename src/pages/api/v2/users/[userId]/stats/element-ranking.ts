import { accessError, buildMeta, withMeta, writeV2Result, err } from "@/middlewares/api/apiResult";
import { withUserApiHandler } from "@/middlewares/api/withUserApiHandler";
import { handleStatsElementRanking } from "@/lib/subhandlers/stats";
import { statsElementRankingSchema } from "@/schemas/stats/elementRanking";
import { parseQuery } from "@/services/nextRequest/parseBody";

/** 要素ごとの総合 BPI のランキング（☆12） */
export default withUserApiHandler(
  (req, res) => {
    if (req.method !== "GET") {
      writeV2Result(res, err(405, "Method Not Allowed"));
      return null;
    }
    return parseQuery(statsElementRankingSchema, req.query, res);
  },
  async (req, res, query, access) => {
    const viewerId = access.viewerId ?? null;
    writeV2Result(
      res,
      withMeta(
        await handleStatsElementRanking(query, viewerId),
        buildMeta(viewerId, query.userId),
      ),
    );
  },
  { onReject: (res, access) => writeV2Result(res, accessError(access)!) },
);

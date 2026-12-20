import { accessError, buildMeta, withMeta, writeV2Result, err } from "@/middlewares/api/apiResult";
import { withUserApiHandler } from "@/middlewares/api/withUserApiHandler";
import { handleStatsPredictedScore } from "@/lib/subhandlers/stats";
import { statsPredictedScoreSchema } from "@/schemas/stats/predictedScore";
import { parseQuery } from "@/services/nextRequest/parseBody";

/** 1 曲の予想スコア（☆12） */
export default withUserApiHandler(
  (req, res) => {
    if (req.method !== "GET") {
      writeV2Result(res, err(405, "Method Not Allowed"));
      return null;
    }
    return parseQuery(statsPredictedScoreSchema, req.query, res);
  },
  async (req, res, query, access) => {
    writeV2Result(
      res,
      withMeta(
        await handleStatsPredictedScore(query),
        buildMeta(access.viewerId ?? null, query.userId),
      ),
    );
  },
  { onReject: (res, access) => writeV2Result(res, accessError(access)!) },
);

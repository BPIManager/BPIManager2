import { accessError, buildMeta, withMeta, writeV2Result, err } from "@/middlewares/api/apiResult";
import { withUserApiHandler } from "@/middlewares/api/withUserApiHandler";
import { handleStatsElements } from "@/lib/subhandlers/stats";
import { statsElementsSchema } from "@/schemas/stats/elements";
import { parseQuery } from "@/services/nextRequest/parseBody";

/** 要素ごとの総合 BPI・順位・得意苦手（☆12） */
export default withUserApiHandler(
  (req, res) => {
    if (req.method !== "GET") {
      writeV2Result(res, err(405, "Method Not Allowed"));
      return null;
    }
    return parseQuery(statsElementsSchema, req.query, res);
  },
  async (req, res, query, access) => {
    writeV2Result(
      res,
      withMeta(
        await handleStatsElements(query),
        buildMeta(access.viewerId ?? null, query.userId),
      ),
    );
  },
  { onReject: (res, access) => writeV2Result(res, accessError(access)!) },
);

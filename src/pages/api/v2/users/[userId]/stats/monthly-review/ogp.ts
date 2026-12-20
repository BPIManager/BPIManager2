import { withRateLimit } from "@/middlewares/api/withRateLimit";
import { withUserApiHandler } from "@/middlewares/api/withUserApiHandler";
import { generateMonthlyReviewOgpImage } from "@/lib/subhandlers/stats";
import { accessError, writeV2Result, err } from "@/middlewares/api/apiResult";
import { parseMonthlyReviewQuery } from "@/lib/subhandlers/stats/monthlyReviewV2/routeQuery";

export default withRateLimit(
  withUserApiHandler(
  parseMonthlyReviewQuery,
  async (req, res, query) => {
    try {
      if (req.method !== "GET" && req.method !== "HEAD") {
        res.setHeader("Allow", ["GET", "HEAD"]);
        writeV2Result(res, err(405, "Method Not Allowed"));
        return;
      }
      res.setHeader("Content-Type", "image/png");
      // OGPクローラー・CDNでのキャッシュを許容しつつ、月次データの更新は
      // 反映されるよう短めのs-maxageにする
      res.setHeader(
        "Cache-Control",
        "public, s-maxage=3600, stale-while-revalidate=86400",
      );
      if (req.method === "HEAD") {
        res.status(200).end();
        return;
      }
      const png = await generateMonthlyReviewOgpImage({
        userId: query.userId,
        version: query.version,
        month: query.month,
        sections: query.sections,
        compareVersion: query.compareVersion,
      });
      res.status(200).send(png);
    } catch (error) {
      console.error(error);
      writeV2Result(res, err(500, "Internal Server Error"));
    }
  },
  {
    onReject: (res, access) => writeV2Result(res, accessError(access)!),
  },
),
  { windowMs: 60_000, max: 20, name: "monthly-review-ogp" },
);

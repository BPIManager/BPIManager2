import type { NextApiRequest, NextApiResponse } from "next";
import { withAuth } from "@/middlewares/api/withAuth";
import { checkProfileAccess } from "@/middlewares/api/withApiOnProfile";
import { createGalleryUpload, listGallery } from "@/lib/subhandlers/gallery";
import {
  buildMeta,
  err,
  withMeta,
  writeV2Result,
} from "@/middlewares/api/apiResult";

/** アップロード枠の作成。APIキー由来のセッションは拒否する */
const postHandler = withAuth(
  async (req: NextApiRequest, res: NextApiResponse) => {
    const uid = req.query.userId as string;
    try {
      const access = await checkProfileAccess(req, uid);
      if (!access.hasAccess || access.viewerId !== uid) {
        return writeV2Result(res, err(403, "Forbidden"));
      }
      const { result, targetUserId, viewerId } = await createGalleryUpload(
        req,
        uid,
      );
      return writeV2Result(
        res,
        withMeta(result, buildMeta(viewerId, targetUserId)),
      );
    } catch (error) {
      console.error(error);
      writeV2Result(res, err(500, "Internal Server Error"));
    }
  },
  { rejectApiKeySession: true },
);

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method === "POST") return postHandler(req, res);
  const uid = req.query.userId as string;

  try {
    const access = await checkProfileAccess(req, uid);

    if (req.method === "GET") {
      const { result, targetUserId, viewerId } = await listGallery(uid, access);
      return writeV2Result(
        res,
        withMeta(result, buildMeta(viewerId, targetUserId)),
      );
    }

    res.setHeader("Allow", ["GET", "POST"]);
    writeV2Result(res, err(405, "Method Not Allowed"));
  } catch (error) {
    console.error(error);
    writeV2Result(res, err(500, "Internal Server Error"));
  }
}

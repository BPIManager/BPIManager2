import type { NextApiResponse } from "next";
import {
  AuthenticatedNextApiRequest,
  withAuth,
} from "@/middlewares/api/withAuth";
import {
  completeGalleryUpload,
  deleteGalleryImage,
} from "@/lib/subhandlers/gallery";
import {
  buildMeta,
  err,
  withMeta,
  writeV2Result,
} from "@/middlewares/api/apiResult";

async function handler(req: AuthenticatedNextApiRequest, res: NextApiResponse) {
  const uid = req.query.userId as string;
  const imageId = req.query.imageId as string;
  if (req.authUid !== uid) return writeV2Result(res, err(403, "Forbidden"));

  if (req.method !== "PATCH" && req.method !== "DELETE") {
    res.setHeader("Allow", ["PATCH", "DELETE"]);
    return writeV2Result(res, err(405, "Method Not Allowed"));
  }
  try {
    const { result, targetUserId, viewerId } =
      req.method === "PATCH"
        ? await completeGalleryUpload(uid, imageId)
        : await deleteGalleryImage(uid, imageId);
    writeV2Result(res, withMeta(result, buildMeta(viewerId, targetUserId)));
  } catch (error) {
    console.error(error);
    writeV2Result(res, err(500, "Internal Server Error"));
  }
}

export default withAuth(handler, { rejectApiKeySession: true });

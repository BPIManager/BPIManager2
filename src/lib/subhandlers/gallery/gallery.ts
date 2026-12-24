import type { NextApiRequest } from "next";
import { v4 as uuidv4 } from "uuid";
import type { AccessResult } from "@/middlewares/api/withApi";
import { accessError, err, ok } from "@/middlewares/api/apiResult";
import { invalidBody } from "@/middlewares/api/validationError";
import { resultImagesRepo } from "@/lib/db/domains/resultImages";
import { profileSettingsRepo } from "@/lib/db/domains/profileSettings";
import { fetchExternalGalleryItems } from "@/lib/externalFeeds";
import { isR2Configured, signR2Get, signR2Put } from "@/lib/storage/r2";
import { galleryUploadSchema } from "@/schemas/gallery/upload";
import { verifyTurnstileToken } from "@/lib/turnstile/verify";
import { clientIp } from "@/lib/turnstile/clientIp";
import { GALLERY_MAX_IMAGES } from "@/constants/profile/gallery";
import type { GalleryResponse } from "@/types/users/gallery";
import { type HandleOutcome } from "@/lib/subhandlers/shared";

/** 置いた画像に期限付きの URL を付ける。R2 が無い環境では空 */
async function listImages(uid: string) {
  if (!isR2Configured()) return [];
  const rows = await resultImagesRepo.listReady(uid);
  return Promise.all(
    rows.map(async (r) => ({
      id: r.id,
      url: await signR2Get(r.r2Key),
      width: r.width,
      height: r.height,
      caption: r.caption,
      songId: r.songId,
      song:
        r.songId !== null && r.title !== null
          ? {
              songId: r.songId,
              title: r.title,
              difficulty: r.difficulty ?? "",
              level: Number(r.difficultyLevel ?? 0),
            }
          : null,
      exScore: r.exScore,
      createdAt: new Date(r.createdAt).toISOString(),
    })),
  );
}

/** GET /users/[userId]/gallery: 閲覧できる人にだけ、画像（期限付きの URL）とリンク先の動画・記事を返す */
export async function listGallery(
  uid: string,
  access: AccessResult,
): Promise<HandleOutcome<GalleryResponse>> {
  const viewerId = access.viewerId ?? null;
  const base = { targetUserId: uid, viewerId };
  const denied = accessError(access);
  if (denied) return { result: denied, ...base };

  const [images, external] = await Promise.all([
    listImages(uid),
    profileSettingsRepo
      .get(uid)
      .then((settings) => fetchExternalGalleryItems(settings.links)),
  ]);
  const response: GalleryResponse = { images, external };
  if (viewerId === uid) {
    const used = await resultImagesRepo.countByUser(uid);
    response.remaining = Math.max(0, GALLERY_MAX_IMAGES - used);
  }
  return { result: ok(response), ...base };
}

/** POST /users/[userId]/gallery: Turnstile を確かめ、画像ごとに台帳へ pending で載せて R2 へ直接 PUT する URL を返す */
export async function createGalleryUpload(
  req: NextApiRequest,
  uid: string,
): Promise<HandleOutcome<{ uploads: { id: string; uploadUrl: string }[] }>> {
  const base = { targetUserId: uid, viewerId: uid };
  if (!isR2Configured()) {
    return { result: err(503, "Gallery storage is not configured"), ...base };
  }
  const parsed = galleryUploadSchema.safeParse(req.body);
  if (!parsed.success) {
    return {
      result: invalidBody(parsed.error, galleryUploadSchema),
      ...base,
    };
  }
  const { turnstileToken, images } = parsed.data;
  const used = await resultImagesRepo.countByUser(uid);
  if (used + images.length > GALLERY_MAX_IMAGES) {
    return {
      result: err(409, `画像は ${GALLERY_MAX_IMAGES} 枚までです`),
      ...base,
    };
  }
  if (!(await verifyTurnstileToken(turnstileToken, clientIp(req)))) {
    return {
      result: err(403, "ボット確認に失敗しました。再度お試しください"),
      ...base,
    };
  }

  const uploads = [];
  for (const { contentType, bytes, ...meta } of images) {
    const id = uuidv4();
    const ext = contentType === "image/webp" ? "webp" : "jpg";
    const r2Key = `gallery/${uid}/${id}.${ext}`;
    await resultImagesRepo.create({
      id,
      userId: uid,
      r2Key,
      contentType,
      bytes,
      ...meta,
    });
    uploads.push({ id, uploadUrl: await signR2Put(r2Key, contentType, bytes) });
  }
  return { result: ok({ uploads }), ...base };
}

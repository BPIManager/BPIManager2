import { err, ok } from "@/middlewares/api/apiResult";
import { resultImagesRepo } from "@/lib/db/domains/resultImages";
import { deleteR2Object, headR2Object } from "@/lib/storage/r2";
import { IMAGE_ID } from "./_shared";
import { type HandleOutcome } from "@/lib/subhandlers/shared";

/** PATCH /users/[userId]/gallery/[imageId]: R2 に宣言どおりの大きさで置かれたのを確かめて公開する */
export async function completeGalleryUpload(
  uid: string,
  imageId: string,
): Promise<HandleOutcome<{ id: string }>> {
  const base = { targetUserId: uid, viewerId: uid };
  if (!IMAGE_ID.test(imageId))
    return { result: err(400, "Invalid id"), ...base };
  const image = await resultImagesRepo.getById(uid, imageId);
  if (!image) return { result: err(404, "Not found"), ...base };

  const size = await headR2Object(image.r2Key);
  if (size === null || size !== image.bytes) {
    return { result: err(409, "Upload is not finished"), ...base };
  }
  await resultImagesRepo.markReady(uid, imageId);
  return { result: ok({ id: imageId }), ...base };
}

/** DELETE /users/[userId]/gallery/[imageId]: R2 の本体を消してから台帳から外す */
export async function deleteGalleryImage(
  uid: string,
  imageId: string,
): Promise<HandleOutcome<{ id: string }>> {
  const base = { targetUserId: uid, viewerId: uid };
  if (!IMAGE_ID.test(imageId))
    return { result: err(400, "Invalid id"), ...base };
  const image = await resultImagesRepo.getById(uid, imageId);
  if (!image) return { result: err(404, "Not found"), ...base };

  await deleteR2Object(image.r2Key);
  await resultImagesRepo.delete(uid, imageId);
  return { result: ok({ id: imageId }), ...base };
}

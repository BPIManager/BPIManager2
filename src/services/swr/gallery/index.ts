import type { User as FirebaseUser } from "firebase/auth";
import { API_V2_PREFIX } from "@/constants/logic/apiEndpoints";
import { authFetch } from "@/utils/common/fetch";
import { unwrapApiResponse } from "@/services/swr/fetchV2";
import type { CompressedImage } from "@/utils/gallery/compressImage";

/** 画像に添える情報 */
export interface GalleryUploadMeta {
  caption: string | null;
  songId: number | null;
  exScore: number | null;
}

export const galleryUrl = (userId: string) =>
  `${API_V2_PREFIX}/users/${userId}/gallery`;

/**
 * まとめて台帳に載せ、R2 へ 1 枚ずつ直接置き、置けたことをサーバーに確かめさせる
 */
export async function uploadGalleryImages(
  fbUser: FirebaseUser,
  entries: { image: CompressedImage; meta: GalleryUploadMeta }[],
  turnstileToken: string,
): Promise<void> {
  const base = galleryUrl(fbUser.uid);
  const { uploads } = await unwrapApiResponse<{
    uploads: { id: string; uploadUrl: string }[];
  }>(
    await authFetch(base, "POST", fbUser, {
      turnstileToken,
      images: entries.map(({ image, meta }) => ({
        contentType: image.contentType,
        bytes: image.blob.size,
        width: image.width,
        height: image.height,
        ...meta,
      })),
    }),
  );

  for (const [i, { id, uploadUrl }] of uploads.entries()) {
    const { image } = entries[i];
    const put = await fetch(uploadUrl, {
      method: "PUT",
      headers: { "Content-Type": image.contentType },
      body: image.blob,
    });
    if (!put.ok) throw new Error(`Upload failed: ${put.status}`);
    await unwrapApiResponse(await authFetch(`${base}/${id}`, "PATCH", fbUser));
  }
}

export async function deleteGalleryImage(fbUser: FirebaseUser, id: string) {
  await unwrapApiResponse(
    await authFetch(`${galleryUrl(fbUser.uid)}/${id}`, "DELETE", fbUser),
  );
}

import { useState } from "react";
import { toast } from "sonner";
import { useUser } from "@/contexts/users/UserContext";
import { useAuthedSWRV2 } from "@/hooks/common/useAuthedSWRV2";
import {
  deleteGalleryImage,
  galleryUrl,
  uploadGalleryImages,
  type GalleryUploadMeta,
} from "@/services/swr/gallery";
import { compressImage } from "@/utils/gallery/compressImage";
import type { GalleryResponse } from "@/types/users/gallery";
import { mergeGalleryItems, viewerTargetOf } from "@/utils/gallery/items";

/**
 * ユーザーのリザルトギャラリー。本人なら追加・削除もできる
 *
 * @param userId - 対象ユーザー ID（未定義ならフェッチしない）
 */
export const useGallery = (userId: string | undefined) => {
  const { fbUser, isLoading: fbLoading } = useUser();
  const isOwner = !!fbUser && fbUser.uid === userId;
  const [isUploading, setIsUploading] = useState(false);

  const { data, error, isLoading, mutate } = useAuthedSWRV2<GalleryResponse>(
    !fbLoading && userId ? galleryUrl(userId) : null,
    // 画像の URL は 1 時間で切れるので、開き直したときに取り直す
    { revalidateOnFocus: false, dedupingInterval: 30 * 60 * 1000 },
  );

  const upload = async (
    entries: { file: File; meta: GalleryUploadMeta }[],
    turnstileToken: string,
  ) => {
    if (!fbUser || !isOwner) return;
    setIsUploading(true);
    try {
      const compressed = await Promise.all(
        entries.map(async ({ file, meta }) => ({
          image: await compressImage(file),
          meta,
        })),
      );
      await uploadGalleryImages(fbUser, compressed, turnstileToken);
      await mutate();
      return true;
    } catch (e) {
      const reason = e instanceof Error && e.message ? `: ${e.message}` : "";
      toast.error(`アップロードに失敗しました${reason}`);
      await mutate();
      return false;
    } finally {
      setIsUploading(false);
    }
  };

  const remove = async (id: string) => {
    if (!fbUser || !isOwner) return;
    await mutate(
      async (current) => {
        await deleteGalleryImage(fbUser, id);
        return (
          current && {
            ...current,
            images: current.images.filter((img) => img.id !== id),
            remaining: (current.remaining ?? 0) + 1,
          }
        );
      },
      { revalidate: false },
    );
  };

  return {
    images: data?.images ?? [],
    items: mergeGalleryItems(data),
    targetOf: (id: string | null) => viewerTargetOf(data, id),
    remaining: data?.remaining,
    isOwner,
    isLoading,
    isError: !!error,
    isUploading,
    upload,
    remove,
  };
};

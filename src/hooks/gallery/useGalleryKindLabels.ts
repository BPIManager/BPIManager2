import { useTranslation } from "@/hooks/common/useTranslation";
import type { GalleryItemKind } from "@/types/users/gallery";

/** ギャラリーのサムネイル右上の印の読み上げ名 */
export const useGalleryKindLabels = (): Record<GalleryItemKind, string> => {
  const { t } = useTranslation();
  return {
    image: t("gallery.kind.image"),
    video: t("gallery.kind.video"),
    article: t("gallery.kind.article"),
  };
};

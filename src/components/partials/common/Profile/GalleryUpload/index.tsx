"use client";

import { ImagePlus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import Box from "@/components/ui/complex/layout/box/box";
import { useGalleryDraft } from "@/hooks/gallery/useGalleryDraft";
import type { useGallery } from "@/hooks/gallery/useGallery";
import { useTranslation } from "@/hooks/common/useTranslation";
import GalleryUploadSheet from "./sheet";

/** 本人だけに出す、画像を選んでアップロードするボタン。iconOnly なら＋だけにする */
const GalleryUploadButton = ({
  gallery,
  iconOnly = false,
}: {
  gallery: ReturnType<typeof useGallery>;
  iconOnly?: boolean;
}) => {
  const { t } = useTranslation();
  const draft = useGalleryDraft();
  if (!gallery.isOwner) return null;
  const canAdd = (gallery.remaining ?? 0) > 0;

  return (
    <>
      <Button
        asChild
        size={iconOnly ? "icon-sm" : "sm"}
        variant={iconOnly ? "ghost" : "default"}
        disabled={!canAdd}
      >
        <label aria-label={iconOnly ? t("gallery.add") : undefined}>
          {iconOnly ? <Plus aria-hidden /> : <ImagePlus aria-hidden />}
          {!iconOnly && t("gallery.add")}
          <Box asChild display="hidden">
            <input
              type="file"
              accept="image/*"
              multiple
              disabled={!canAdd}
              onChange={(e) => {
                const files = [...(e.target.files ?? [])].slice(
                  0,
                  gallery.remaining ?? 0,
                );
                if (files.length > 0) draft.select(files);
                e.target.value = "";
              }}
            />
          </Box>
        </label>
      </Button>
      <GalleryUploadSheet
        draft={draft}
        upload={gallery.upload}
        isUploading={gallery.isUploading}
      />
    </>
  );
};

export default GalleryUploadButton;

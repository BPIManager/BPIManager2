"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import ActionConfirmDialog from "@/components/ui/complex/overlay/action-confirm-dialog/action-confirm-dialog";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import {
  GalleryPhoto,
  GalleryVideo,
} from "@/components/ui/complex/media/gallery-grid/gallery-grid";
import { useTranslation } from "@/hooks/common/useTranslation";
import dayjs from "@/lib/dayjs";
import type { GalleryViewerTarget } from "@/types/users/gallery";

/** ギャラリーの画像を大きく開くか、YouTube の動画をページの中で再生する。onDelete を渡すと画像に削除ボタンを出す */
const GalleryViewer = ({
  target,
  onClose,
  onDelete,
}: {
  target: GalleryViewerTarget | null;
  onClose: () => void;
  onDelete?: (id: string) => Promise<void>;
}) => {
  const { t } = useTranslation();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const image = target?.type === "image" ? target.image : null;

  return (
    <>
      <ResponsiveSheet
        open={!!target}
        onOpenChange={(open) => !open && onClose()}
        title={target?.type === "video" ? target.title : t("gallery.title")}
        hideTitle
        size="2xl"
        footer={
          image &&
          onDelete && (
            <Button
              variant="destructive"
              onClick={() => setConfirmDelete(true)}
            >
              <Trash2 aria-hidden />
              {t("common.delete")}
            </Button>
          )
        }
      >
        {target?.type === "video" && (
          <GalleryVideo videoId={target.videoId} title={target.title} />
        )}
        {image && (
          <GalleryPhoto
            url={image.url}
            alt={image.song?.title || image.caption || t("gallery.alt")}
            title={image.song?.title}
            caption={image.caption}
            meta={[
              ...(image.song
                ? [`${image.song.difficulty} ${image.song.level}`]
                : []),
              ...(image.exScore !== null ? [`EX ${image.exScore}`] : []),
              dayjs(image.createdAt).format("YYYY-MM-DD"),
            ]}
          />
        )}
      </ResponsiveSheet>

      {onDelete && (
        <ActionConfirmDialog
          isOpen={confirmDelete}
          onClose={() => setConfirmDelete(false)}
          onConfirm={async () => {
            if (image) await onDelete(image.id);
            setConfirmDelete(false);
            onClose();
          }}
          title={t("gallery.deleteTitle")}
          description={t("gallery.deleteDesc")}
          confirmLabel={t("common.delete")}
          isDestructive
        />
      )}
    </>
  );
};

export default GalleryViewer;

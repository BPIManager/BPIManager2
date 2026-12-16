"use client";

import { useState } from "react";
import Turnstile from "@/components/partials/common/Turnstile";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import GalleryDraftList from "@/components/ui/complex/media/gallery-draft-list/gallery-draft-list";
import Flex from "@/components/ui/complex/layout/box/flex";
import type { useGalleryDraft } from "@/hooks/gallery/useGalleryDraft";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { GalleryUploadMeta } from "@/services/swr/gallery";

/** 選んだ画像にひとことを添え、ボット確認を通してからアップロードする */
const GalleryUploadSheet = ({
  draft,
  upload,
  isUploading,
}: {
  draft: ReturnType<typeof useGalleryDraft>;
  upload: (
    entries: { file: File; meta: GalleryUploadMeta }[],
    turnstileToken: string,
  ) => Promise<boolean | undefined>;
  isUploading: boolean;
}) => {
  const { t } = useTranslation();
  const [caption, setCaption] = useState("");
  const [token, setToken] = useState("");
  // トークンは使い捨てのため、送るたびにウィジェットを作り直す
  const [widgetKey, setWidgetKey] = useState(0);

  const close = () => {
    setCaption("");
    setToken("");
    draft.clear();
  };

  const start = async () => {
    const done = await upload(
      draft.drafts.map((d) => ({
        file: d.file,
        meta: {
          caption: caption.trim() || null,
          songId: null,
          exScore: null,
        },
      })),
      token,
    );
    setToken("");
    setWidgetKey((k) => k + 1);
    if (done) close();
  };

  return (
    <ResponsiveSheet
      open={draft.drafts.length > 0}
      onOpenChange={(open) => {
        if (!open && !isUploading) close();
      }}
      title={t("gallery.add")}
      footer={
        <Button onClick={start} disabled={isUploading || !token}>
          {isUploading ? <LoadingSpinner size="sm" /> : t("gallery.upload")}
        </Button>
      }
    >
      <Flex direction="col" gap={4}>
        <GalleryDraftList
          previews={draft.drafts.map((d) => ({ key: d.key, src: d.preview }))}
        />
        <Textarea
          value={caption}
          maxLength={200}
          onChange={(e) => setCaption(e.target.value)}
          placeholder={t("gallery.captionPlaceholder")}
        />
        <Turnstile key={widgetKey} onVerify={setToken} />
      </Flex>
    </ResponsiveSheet>
  );
};

export default GalleryUploadSheet;

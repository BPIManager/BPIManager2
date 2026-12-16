"use client";

import { useState } from "react";
import { Images } from "lucide-react";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import EmptyState from "@/components/ui/complex/feedback/empty-state/empty-state";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import SegmentedControl from "@/components/ui/complex/navigation/segmented-control/segmented-control";
import GalleryGrid from "@/components/ui/complex/media/gallery-grid/gallery-grid";
import GalleryViewer from "@/components/partials/common/Profile/GalleryViewer";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import { useGallery } from "@/hooks/gallery/useGallery";
import { useGalleryKindLabels } from "@/hooks/gallery/useGalleryKindLabels";
import { useTranslation } from "@/hooks/common/useTranslation";
import dayjs from "@/lib/dayjs";
import { filterGalleryItems, type GalleryFilter } from "@/utils/gallery/items";
import GalleryUploadButton from "@/components/partials/common/Profile/GalleryUpload";

/** ユーザーのリザルトギャラリーと、リンクから拾った動画・記事。本人は画像の追加・削除ができる */
const GallerySection = ({ userId }: { userId: string }) => {
  const { t } = useTranslation();
  const kindLabels = useGalleryKindLabels();
  const gallery = useGallery(userId);
  const [openId, setOpenId] = useState<string | null>(null);
  const [filter, setFilter] = useState<GalleryFilter>("all");

  const hasExternal = gallery.items.some((i) => i.kind !== "image");
  const items = filterGalleryItems(gallery.items, filter).map((item) => ({
    ...item,
    meta: [...item.meta, dayjs(item.createdAt).format("YYYY-MM-DD")],
  }));

  if (gallery.isError) {
    return (
      <Box asChild minH={64}>
        <FetchErrorState />
      </Box>
    );
  }

  return (
    <DashCard gap={4}>
      <CardHeader
        title={t("gallery.title")}
        actions={
          gallery.isOwner && (
            <Flex align="center" gap={2}>
              {gallery.remaining !== undefined && (
                <Text textStyle="body" tone="muted" numeric>
                  {t("gallery.remaining")} {gallery.remaining}
                </Text>
              )}
              <GalleryUploadButton gallery={gallery} />
            </Flex>
          )
        }
      />

      {hasExternal && (
        <SegmentedControl
          label={t("gallery.filter")}
          size="sm"
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: t("gallery.filter.all") },
            { value: "image", label: kindLabels.image, icon: Images },
            { value: "video", label: "YouTube" },
            { value: "article", label: "note" },
          ]}
        />
      )}

      {gallery.isLoading ? (
        <Flex justify="center" padY="xl">
          <LoadingSpinner />
        </Flex>
      ) : items.length === 0 ? (
        <EmptyState icon={Images} title={t("gallery.empty")} size="compact" />
      ) : (
        <GalleryGrid
          items={items}
          onOpen={setOpenId}
          fallbackAlt={t("gallery.alt")}
          kindLabels={kindLabels}
        />
      )}

      <GalleryViewer
        target={gallery.targetOf(openId)}
        onClose={() => setOpenId(null)}
        onDelete={gallery.isOwner ? gallery.remove : undefined}
      />
    </DashCard>
  );
};

export default GallerySection;

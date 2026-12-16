"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import GalleryGrid from "@/components/ui/complex/media/gallery-grid/gallery-grid";
import Box from "@/components/ui/complex/layout/box/box";
import GalleryViewer from "@/components/partials/common/Profile/GalleryViewer";
import GalleryUploadButton from "@/components/partials/common/Profile/GalleryUpload";
import Flex from "@/components/ui/complex/layout/box/flex";
import { useGallery } from "@/hooks/gallery/useGallery";
import { useGalleryKindLabels } from "@/hooks/gallery/useGalleryKindLabels";
import { useTranslation } from "@/hooks/common/useTranslation";

/** 概要ページに出すギャラリーの最初の 1 行。本人以外には、何も無ければ出さない */
const GallerySummary = ({ userId }: { userId: string }) => {
  const { t } = useTranslation();
  const kindLabels = useGalleryKindLabels();
  const gallery = useGallery(userId);
  const [openId, setOpenId] = useState<string | null>(null);

  if (gallery.items.length === 0 && !gallery.isOwner) return null;

  return (
    <DashCard gap={4}>
      <CardHeader
        title={t("gallery.title")}
        actions={
          <Flex align="center" gap={1}>
            <GalleryUploadButton gallery={gallery} iconOnly />
            <Button asChild variant="ghost" size="icon-sm">
              <Link
                href={`/users/${userId}/gallery`}
                aria-label={t("gallery.title")}
              >
                <Box as={ChevronRight} h={4} w={4} />
              </Link>
            </Button>
          </Flex>
        }
      />
      <GalleryGrid
        items={gallery.items.map((item) => ({ ...item, meta: [] }))}
        layout="row"
        onOpen={setOpenId}
        fallbackAlt={t("gallery.alt")}
        kindLabels={kindLabels}
      />
      <GalleryViewer
        target={gallery.targetOf(openId)}
        onClose={() => setOpenId(null)}
      />
    </DashCard>
  );
};

export default GallerySummary;

"use client";

import { Share2, Copy, Check, Image as ImageIcon } from "lucide-react";
import { useState } from "react";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { TranslationKey } from "@/lib/i18n/translations";
import {
  OGP_SECTION_KEYS,
  type OgpSectionKey,
} from "@/lib/monthly-review/ogpSections";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";
import Text from "@/components/ui/complex/typography/text";

const SECTION_LABEL_KEYS: Record<OgpSectionKey, TranslationKey> = {
  topSongs: "monthlyReview.shareFab.sectionTopSongs",
  radar: "monthlyReview.shareFab.sectionRadar",
  growth: "monthlyReview.shareFab.sectionGrowth",
  arena: "monthlyReview.shareFab.sectionArena",
};

function SectionSlotRow({
  label,
  options,
  selected,
  onSelect,
}: {
  label: string;
  options: OgpSectionKey[];
  selected: OgpSectionKey;
  onSelect: (key: OgpSectionKey) => void;
}) {
  const { t } = useTranslation();
  return (
    <Stack gap="sm">
      <Text
        style={{ color: "rgba(255,255,255,0.4)" }}
        variant="inherit"
        size="xs"
        weight="bold"
      >
        {label}
      </Text>
      <Inline gap="md" wrap align="stretch">
        {options.map((key) => {
          const isSelected = key === selected;
          return (
            <Button
              variant="unstyled"
              key={key}
              onClick={() => onSelect(key)}
              textSize="xs"
              transition="colors"
              paddingX="xl"
              paddingY="md"
              style={
                isSelected
                  ? {
                      background: "rgba(56,189,248,0.18)",
                      border: "1px solid rgba(56,189,248,0.5)",
                      color: "#38bdf8",
                    }
                  : {
                      background: "rgba(255,255,255,0.04)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      color: "rgba(255,255,255,0.55)",
                    }
              }
              weight="bold"
            >
              {t(SECTION_LABEL_KEYS[key])}
            </Button>
          );
        })}
      </Inline>
    </Stack>
  );
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sections: [OgpSectionKey, OgpSectionKey];
  onSelectLeft: (key: OgpSectionKey) => void;
  onSelectRight: (key: OgpSectionKey) => void;
  previewUrl: string;
  previewLoaded: boolean;
  onPreviewLoad: () => void;
  twitterUrl: string;
  pageUrl: string;
  onCopyUrl: () => void;
}

const ShareFabUI = ({
  open,
  onOpenChange,
  sections,
  onSelectLeft,
  onSelectRight,
  previewUrl,
  previewLoaded,
  onPreviewLoad,
  twitterUrl,
  pageUrl,
  onCopyUrl,
}: Props) => {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    onCopyUrl();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Drawer open={open} onOpenChange={onOpenChange} direction="bottom">
      <Button
        variant="unstyled"
        onClick={() => onOpenChange(true)}
        aria-label={t("monthlyReview.shareFab.fabLabel")}
        right="4"
        bottom="6"
        position="fixed"
        zIndex="50"
        backdropBlur="sm"
        transition="transform"
        hoverScale="sm"
        display="flex"
        height="12"
        width="12"
        align="center"
        justify="center"
        style={{
          background: "rgba(56,189,248,0.15)",
          border: "1px solid rgba(56,189,248,0.4)",
          color: "#38bdf8",
        }}
      >
        <Share2 className="h-5 w-5" />
      </Button>

      <DrawerContent
        className="border-white/10! text-white!"
        style={{ background: "#0a0a0f" }}
      >
        <DrawerHeader>
          <DrawerTitle className="text-white!">
            {t("monthlyReview.shareFab.title")}
          </DrawerTitle>
        </DrawerHeader>

        <Stack
          paddingBottom="4xl"
          gap="2xl"
          minHeight="0"
          scrollable
          paddingX="xl"
        >
          <Stack gap="md">
            <Inline
              textSize="11px"
              textWeight="bold"
              textTracking="wide"
              style={{ color: "rgba(56,189,248,0.85)" }}
              gap="sm"
              align="center"
            >
              <ImageIcon className="h-3 w-3" />
              {t("monthlyReview.shareFab.previewLabel")}
            </Inline>
            <div
              className="relative w-full overflow-hidden rounded-xl p-2"
              style={{
                maxWidth: 480,
                margin: "0 auto",
                border: "1px dashed rgba(255,255,255,0.18)",
                background: "rgba(255,255,255,0.02)",
              }}
            >
              <div
                className="relative w-full overflow-hidden rounded-lg"
                style={{
                  aspectRatio: "1200 / 630",
                  background: "rgba(255,255,255,0.04)",
                }}
              >
                {!previewLoaded && (
                  <Skeleton className="absolute inset-0 h-full w-full bg-white/5!" />
                )}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  key={previewUrl}
                  src={previewUrl}
                  alt={t("monthlyReview.shareFab.title")}
                  onLoad={onPreviewLoad}
                  className="h-full w-full object-cover transition-opacity duration-300"
                  style={{ opacity: previewLoaded ? 1 : 0 }}
                />
              </div>
            </div>
          </Stack>

          <Stack gap="lg">
            <SectionSlotRow
              label={t("monthlyReview.shareFab.leftSlot")}
              options={OGP_SECTION_KEYS.filter((k) => k !== sections[1])}
              selected={sections[0]}
              onSelect={onSelectLeft}
            />
            <SectionSlotRow
              label={t("monthlyReview.shareFab.rightSlot")}
              options={OGP_SECTION_KEYS.filter((k) => k !== sections[0])}
              selected={sections[1]}
              onSelect={onSelectRight}
            />
          </Stack>

          <Inline
            asChild
            align="center"
            justify="center"
            gap="md"
            radius="full"
            paddingX="3xl"
            paddingY="lg"
          >
            <Text
              href={twitterUrl}
              target="_blank"
              rel="noopener noreferrer"
              transition="all"
              className="hover:scale-105"
              style={{
                background: "rgba(29,161,242,0.15)",
                border: "1px solid rgba(29,161,242,0.4)",
                color: "#1da1f2",
              }}
              variant="inherit"
              as="a"
              size="sm"
              weight="bold"
            >
              <Share2 className="h-4 w-4" />
              {t("monthlyReview.shareFab.shareX")}
            </Text>
          </Inline>

          <Inline
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.1)",
            }}
            gap="md"
            align="center"
            radius="full"
            paddingX="xl"
            paddingY="comfortable"
          >
            <Text
              grow
              style={{ color: "rgba(255,255,255,0.5)" }}
              variant="inherit"
              size="xs"
              truncate
            >
              {pageUrl}
            </Text>
            <Button
              variant="unstyled"
              onClick={handleCopy}
              aria-label={t("monthlyReview.shareFab.copyUrl")}
              textSize="xs"
              transition="colors"
              display="flex"
              noShrink
              align="center"
              gap="xs"
              paddingX="lg"
              paddingY="sm"
              style={{
                background: "rgba(255,255,255,0.08)",
                color: "rgba(255,255,255,0.75)",
              }}
              weight="bold"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              {t("monthlyReview.shareFab.copyUrl")}
            </Button>
          </Inline>
        </Stack>
      </DrawerContent>
    </Drawer>
  );
};

export default ShareFabUI;
